import { NextResponse } from 'next/server';
import { supabase } from '../../../lib/supabase';
import {
  cleanString,
  clampInt,
  extractGeo,
  isBotUserAgent,
  isMissingTableError,
  isValidUuid,
  parseUserAgent,
} from '../../../lib/visitorTracking';

export const dynamic = 'force-dynamic';

let warnedMissingTable = false;

function handleMissingTable(error) {
  if (!warnedMissingTable) {
    warnedMissingTable = true;
    console.warn(
      '⚠️ Visitor tracking tables missing in Supabase. Run supabase/visitor_tracking.sql:',
      error?.message || error
    );
  }
  return NextResponse.json({ ok: false, setupRequired: true });
}

export async function POST(req) {
  try {
    const ua = req.headers.get('user-agent') || '';
    if (!ua.trim() || isBotUserAgent(ua)) {
      return NextResponse.json({ ok: true, ignored: 'bot' });
    }

    const raw = await req.text();
    if (!raw) {
      return NextResponse.json({ ok: false, error: 'Empty payload' });
    }

    let body;
    try {
      body = JSON.parse(raw);
    } catch {
      return NextResponse.json({ ok: false, error: 'Invalid JSON' });
    }

    if (body.isWebdriver === true) {
      return NextResponse.json({ ok: true, ignored: 'bot' });
    }

    const type = cleanString(body.type, 32);
    const visitorId = cleanString(body.visitorId, 64);
    const sessionId = cleanString(body.sessionId, 64);
    const pagePath = cleanString(body.pagePath || '/', 300) || '/';

    if (!visitorId || !sessionId || pagePath.startsWith('/admin')) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    if (!supabase) {
      return NextResponse.json({ ok: false, configured: false });
    }

    const nowIso = new Date().toISOString();
    const { device, browser, os } = parseUserAgent(ua);
    const { country, region, city } = extractGeo(req.headers);

    if (type === 'pageview') {
      const viewId = cleanString(body.viewId, 64);
      if (!isValidUuid(viewId)) {
        return NextResponse.json({ ok: false, error: 'Invalid viewId' });
      }

      const isNewSession = Boolean(body.isNewSession);
      const pageTitle = cleanString(body.pageTitle, 200);
      const referrer = cleanString(body.referrer, 400);
      const utmSource = cleanString(body.utmSource, 100);
      const utmMedium = cleanString(body.utmMedium, 100);
      const utmCampaign = cleanString(body.utmCampaign, 120);
      const screenSize = cleanString(body.screenSize, 32);

      const threeSecondsAgoIso = new Date(Date.now() - 3000).toISOString();
      const { data: recentDup, error: dupErr } = await supabase
        .from('website_page_views')
        .select('id')
        .eq('visitor_id', visitorId)
        .eq('page_path', pagePath)
        .gte('created_at', threeSecondsAgoIso)
        .limit(1);

      if (dupErr) {
        if (isMissingTableError(dupErr)) return handleMissingTable(dupErr);
      } else if (Array.isArray(recentDup) && recentDup.length > 0) {
        return NextResponse.json({ ok: true, ignored: 'duplicate' });
      }

      const { data: existingVisitor, error: fetchErr } = await supabase
        .from('website_visitors')
        .select('visitor_id, visit_count, total_page_views')
        .eq('visitor_id', visitorId)
        .maybeSingle();

      if (fetchErr) {
        if (isMissingTableError(fetchErr)) return handleMissingTable(fetchErr);
        return NextResponse.json({ ok: false, error: fetchErr.message });
      }

      let visitCount = 1;
      if (!existingVisitor) {
        const { error: insertVisitorErr } = await supabase
          .from('website_visitors')
          .insert([
            {
              visitor_id: visitorId,
              first_seen_at: nowIso,
              last_seen_at: nowIso,
              visit_count: 1,
              total_page_views: 1,
              total_duration_seconds: 0,
              first_referrer: referrer || null,
              first_utm_source: utmSource || null,
              first_utm_medium: utmMedium || null,
              first_utm_campaign: utmCampaign || null,
              last_country: country || null,
              last_region: region || null,
              last_city: city || null,
              last_device: device,
              last_browser: browser,
              last_os: os,
            },
          ]);
        if (insertVisitorErr) {
          if (isMissingTableError(insertVisitorErr)) {
            return handleMissingTable(insertVisitorErr);
          }
          return NextResponse.json({
            ok: false,
            error: insertVisitorErr.message,
          });
        }
      } else {
        visitCount =
          (existingVisitor.visit_count || 1) + (isNewSession ? 1 : 0);
        const totalPageViews = (existingVisitor.total_page_views || 0) + 1;
        const { error: updateVisitorErr } = await supabase
          .from('website_visitors')
          .update({
            last_seen_at: nowIso,
            visit_count: visitCount,
            total_page_views: totalPageViews,
            ...(country ? { last_country: country } : {}),
            ...(region ? { last_region: region } : {}),
            ...(city ? { last_city: city } : {}),
            last_device: device,
            last_browser: browser,
            last_os: os,
          })
          .eq('visitor_id', visitorId);

        if (updateVisitorErr && isMissingTableError(updateVisitorErr)) {
          return handleMissingTable(updateVisitorErr);
        }
      }

      const isRepeatVisitor = visitCount > 1;
      const { error: pvErr } = await supabase.from('website_page_views').upsert(
        [
          {
            id: viewId,
            visitor_id: visitorId,
            session_id: sessionId,
            page_path: pagePath,
            page_title: pageTitle || null,
            referrer: referrer || null,
            utm_source: utmSource || null,
            utm_medium: utmMedium || null,
            utm_campaign: utmCampaign || null,
            country: country || null,
            region: region || null,
            city: city || null,
            device,
            browser,
            os,
            screen_size: screenSize || null,
            duration_seconds: 0,
            max_scroll_percent: 0,
            is_repeat_visitor: isRepeatVisitor,
            created_at: nowIso,
            updated_at: nowIso,
          },
        ],
        { onConflict: 'id' }
      );

      if (pvErr) {
        if (isMissingTableError(pvErr)) return handleMissingTable(pvErr);
        return NextResponse.json({ ok: false, error: pvErr.message });
      }

      return NextResponse.json({
        ok: true,
        visitCount,
        isRepeatVisitor,
      });
    }

    if (type === 'duration') {
      const viewId = cleanString(body.viewId, 64);
      if (!isValidUuid(viewId)) {
        return NextResponse.json({ ok: false, error: 'Invalid viewId' });
      }

      const incomingDuration = clampInt(body.durationSeconds, 0, 7200);
      const incomingScroll = clampInt(body.maxScrollPercent, 0, 100);
      const deltaSeconds = clampInt(body.deltaSeconds, 0, 600);

      const { data: existingPv, error: pvFetchErr } = await supabase
        .from('website_page_views')
        .select('duration_seconds, max_scroll_percent')
        .eq('id', viewId)
        .eq('visitor_id', visitorId)
        .maybeSingle();

      if (pvFetchErr) {
        if (isMissingTableError(pvFetchErr)) {
          return handleMissingTable(pvFetchErr);
        }
        return NextResponse.json({ ok: false, error: pvFetchErr.message });
      }

      if (existingPv) {
        const nextDuration = Math.max(
          existingPv.duration_seconds || 0,
          incomingDuration
        );
        const nextScroll = Math.max(
          existingPv.max_scroll_percent || 0,
          incomingScroll
        );

        await supabase
          .from('website_page_views')
          .update({
            duration_seconds: nextDuration,
            max_scroll_percent: nextScroll,
            updated_at: nowIso,
          })
          .eq('id', viewId)
          .eq('visitor_id', visitorId);
      }

      const { data: visitorRow } = await supabase
        .from('website_visitors')
        .select('total_duration_seconds')
        .eq('visitor_id', visitorId)
        .maybeSingle();

      if (visitorRow) {
        await supabase
          .from('website_visitors')
          .update({
            last_seen_at: nowIso,
            total_duration_seconds:
              (visitorRow.total_duration_seconds || 0) + deltaSeconds,
          })
          .eq('visitor_id', visitorId);
      }

      return NextResponse.json({ ok: true });
    }

    if (type === 'event') {
      const eventName = cleanString(body.eventName, 80);
      if (!eventName) {
        return NextResponse.json({ ok: false, error: 'Missing eventName' });
      }
      const eventLabel = cleanString(body.eventLabel, 200);
      const eventMeta =
        body.eventMeta && typeof body.eventMeta === 'object'
          ? body.eventMeta
          : null;

      await supabase.from('website_visitors').upsert(
        [
          {
            visitor_id: visitorId,
            first_seen_at: nowIso,
            last_seen_at: nowIso,
            visit_count: 1,
            total_page_views: 0,
            total_duration_seconds: 0,
            last_country: country || null,
            last_region: region || null,
            last_city: city || null,
            last_device: device,
            last_browser: browser,
            last_os: os,
          },
        ],
        { onConflict: 'visitor_id', ignoreDuplicates: true }
      );

      const { error: evErr } = await supabase.from('website_events').insert([
        {
          visitor_id: visitorId,
          session_id: sessionId,
          page_path: pagePath,
          event_name: eventName,
          event_label: eventLabel || null,
          event_meta: eventMeta,
          created_at: nowIso,
        },
      ]);

      if (evErr) {
        if (isMissingTableError(evErr)) return handleMissingTable(evErr);
        return NextResponse.json({ ok: false, error: evErr.message });
      }

      return NextResponse.json({ ok: true });
    }

    if (type === 'identify_lead') {
      const leadId = cleanString(body.leadId, 64);
      const leadName = cleanString(body.name, 120);
      const leadPhone = cleanString(body.phone, 40);

      await supabase.from('website_visitors').upsert(
        [
          {
            visitor_id: visitorId,
            first_seen_at: nowIso,
            last_seen_at: nowIso,
            visit_count: 1,
            total_page_views: 0,
            total_duration_seconds: 0,
            last_country: country || null,
            last_region: region || null,
            last_city: city || null,
            last_device: device,
            last_browser: browser,
            last_os: os,
            last_lead_id: leadId || null,
            lead_name: leadName || null,
            lead_phone: leadPhone || null,
          },
        ],
        { onConflict: 'visitor_id', ignoreDuplicates: true }
      );

      const { error: updateErr } = await supabase
        .from('website_visitors')
        .update({
          last_seen_at: nowIso,
          ...(leadId ? { last_lead_id: leadId } : {}),
          ...(leadName ? { lead_name: leadName } : {}),
          ...(leadPhone ? { lead_phone: leadPhone } : {}),
        })
        .eq('visitor_id', visitorId);

      if (updateErr && isMissingTableError(updateErr)) {
        return handleMissingTable(updateErr);
      }

      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ ok: true, ignored: 'unknown_type' });
  } catch (err) {
    console.error('Visitor Track API Error:', err?.message || err);
    return NextResponse.json({ ok: false, error: 'Tracking error' });
  }
}
