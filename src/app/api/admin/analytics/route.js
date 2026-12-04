import { NextResponse } from 'next/server';
import { supabase } from '../../../../lib/supabase';
import { isRequestAuthenticated } from '../../../../lib/adminAuth';
import {
  classifySource,
  isMissingTableError,
} from '../../../../lib/visitorTracking';

export const dynamic = 'force-dynamic';

function getRangeStartIso(range) {
  const now = new Date();
  if (range === 'today') {
    const start = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      0,
      0,
      0,
      0
    );
    return start.toISOString();
  }
  if (range === '30d') {
    return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
  }
  if (range === 'all') {
    return null;
  }
  return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
}

function toIstDateKey(isoStr) {
  try {
    return new Date(isoStr).toLocaleDateString('en-CA', {
      timeZone: 'Asia/Kolkata',
    });
  } catch {
    return String(isoStr).slice(0, 10);
  }
}

export async function GET(req) {
  if (!isRequestAuthenticated(req)) {
    return NextResponse.json(
      { ok: false, error: 'Unauthorized' },
      { status: 401 }
    );
  }

  if (!supabase) {
    return NextResponse.json(
      { ok: false, error: 'Supabase client is not configured.' },
      { status: 500 }
    );
  }

  try {
    const { searchParams } = new URL(req.url);
    const visitorId = searchParams.get('visitorId');

    if (visitorId) {
      const [visitorRes, pvRes, evRes] = await Promise.all([
        supabase
          .from('website_visitors')
          .select('*')
          .eq('visitor_id', visitorId)
          .maybeSingle(),
        supabase
          .from('website_page_views')
          .select('*')
          .eq('visitor_id', visitorId)
          .order('created_at', { ascending: false })
          .limit(200),
        supabase
          .from('website_events')
          .select('*')
          .eq('visitor_id', visitorId)
          .order('created_at', { ascending: false })
          .limit(200),
      ]);

      const err = visitorRes.error || pvRes.error || evRes.error;
      if (err) {
        if (isMissingTableError(err)) {
          return NextResponse.json({ ok: false, setupRequired: true });
        }
        return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
      }

      return NextResponse.json({
        ok: true,
        visitor: visitorRes.data,
        pageViews: pvRes.data || [],
        events: evRes.data || [],
      });
    }

    const range = searchParams.get('range') || '7d';
    const sinceIso = getRangeStartIso(range);
    const fiveMinsAgoIso = new Date(Date.now() - 5 * 60 * 1000).toISOString();

    let pvQuery = supabase
      .from('website_page_views')
      .select(
        'id, visitor_id, session_id, page_path, referrer, utm_source, country, city, device, duration_seconds, max_scroll_percent, is_repeat_visitor, created_at'
      )
      .order('created_at', { ascending: false })
      .limit(5000);

    let evQuery = supabase
      .from('website_events')
      .select('id, visitor_id, page_path, event_name, event_label, created_at')
      .order('created_at', { ascending: false })
      .limit(5000);

    if (sinceIso) {
      pvQuery = pvQuery.gte('created_at', sinceIso);
      evQuery = evQuery.gte('created_at', sinceIso);
    }

    const [pvRes, evRes, activeRes, recentVisitorsRes] = await Promise.all([
      pvQuery,
      evQuery,
      supabase
        .from('website_visitors')
        .select('visitor_id', { count: 'exact', head: true })
        .gte('last_seen_at', fiveMinsAgoIso),
      supabase
        .from('website_visitors')
        .select('*')
        .order('last_seen_at', { ascending: false })
        .limit(50),
    ]);

    const firstErr =
      pvRes.error || evRes.error || activeRes.error || recentVisitorsRes.error;
    if (firstErr) {
      if (isMissingTableError(firstErr)) {
        return NextResponse.json({ ok: false, setupRequired: true });
      }
      return NextResponse.json(
        { ok: false, error: firstErr.message },
        { status: 500 }
      );
    }

    const pageViews = pvRes.data || [];
    const events = evRes.data || [];
    const recentVisitorsRaw = recentVisitorsRes.data || [];

    const uniqueVisitorSet = new Set();
    const repeatVisitorSet = new Set();
    let totalDuration = 0;
    let totalScroll = 0;

    const pageMap = new Map();
    const cityMap = new Map();
    const sourceMap = new Map();
    const deviceMap = new Map();
    const trendMap = new Map();

    for (const pv of pageViews) {
      uniqueVisitorSet.add(pv.visitor_id);
      if (pv.is_repeat_visitor) {
        repeatVisitorSet.add(pv.visitor_id);
      }

      const dur = pv.duration_seconds || 0;
      const scr = pv.max_scroll_percent || 0;
      totalDuration += dur;
      totalScroll += scr;

      // Per-page aggregation
      const path = pv.page_path || '/';
      if (!pageMap.has(path)) {
        pageMap.set(path, {
          pagePath: path,
          views: 0,
          visitors: new Set(),
          durationSum: 0,
          scrollSum: 0,
        });
      }
      const pEntry = pageMap.get(path);
      pEntry.views += 1;
      pEntry.visitors.add(pv.visitor_id);
      pEntry.durationSum += dur;
      pEntry.scrollSum += scr;

      // City aggregation
      const cityName = pv.city || 'Unknown';
      const countryName = pv.country || '';
      const cityKey = `${cityName}__${countryName}`;
      if (!cityMap.has(cityKey)) {
        cityMap.set(cityKey, {
          city: cityName,
          country: countryName,
          views: 0,
        });
      }
      cityMap.get(cityKey).views += 1;

      // Source aggregation
      const src = classifySource(pv.referrer, pv.utm_source);
      if (!sourceMap.has(src)) {
        sourceMap.set(src, { source: src, views: 0, visitors: new Set() });
      }
      const sEntry = sourceMap.get(src);
      sEntry.views += 1;
      sEntry.visitors.add(pv.visitor_id);

      // Device aggregation
      const dev = pv.device || 'Desktop';
      deviceMap.set(dev, (deviceMap.get(dev) || 0) + 1);

      // Daily trend
      const dateKey = toIstDateKey(pv.created_at);
      if (!trendMap.has(dateKey)) {
        trendMap.set(dateKey, {
          date: dateKey,
          views: 0,
          visitors: new Set(),
        });
      }
      const tEntry = trendMap.get(dateKey);
      tEntry.views += 1;
      tEntry.visitors.add(pv.visitor_id);
    }

    const totalPageViews = pageViews.length;
    const uniqueVisitors = uniqueVisitorSet.size;
    const repeatVisitors = repeatVisitorSet.size;
    const newVisitors = Math.max(0, uniqueVisitors - repeatVisitors);

    let whatsappClicks = 0;
    let ctaClicks = 0;
    let leadsCount = 0;

    for (const ev of events) {
      if (ev.event_name === 'whatsapp_click') {
        whatsappClicks += 1;
        ctaClicks += 1;
      } else if (
        ev.event_name === 'phone_click' ||
        ev.event_name === 'email_click' ||
        ev.event_name === 'workspace_app_click'
      ) {
        ctaClicks += 1;
      } else if (ev.event_name === 'generate_lead') {
        leadsCount += 1;
      }
    }

    const recentPathsByVisitor = new Map();
    if (recentVisitorsRaw.length > 0) {
      const ids = recentVisitorsRaw.map((v) => v.visitor_id);
      const { data: recentPvRows } = await supabase
        .from('website_page_views')
        .select('visitor_id, page_path, created_at')
        .in('visitor_id', ids)
        .order('created_at', { ascending: false })
        .limit(400);

      for (const row of recentPvRows || []) {
        if (!recentPathsByVisitor.has(row.visitor_id)) {
          recentPathsByVisitor.set(row.visitor_id, []);
        }
        const arr = recentPathsByVisitor.get(row.visitor_id);
        if (arr.length < 4) {
          arr.push(row.page_path);
        }
      }
    }

    const recentVisitors = recentVisitorsRaw.map((v) => ({
      ...v,
      recentPaths: recentPathsByVisitor.get(v.visitor_id) || [],
    }));

    const topPages = Array.from(pageMap.values())
      .map((p) => ({
        pagePath: p.pagePath,
        views: p.views,
        uniqueVisitors: p.visitors.size,
        avgDurationSeconds: Math.round(p.durationSum / p.views),
        avgScrollPercent: Math.round(p.scrollSum / p.views),
      }))
      .sort((a, b) => b.views - a.views);

    const topCities = Array.from(cityMap.values())
      .sort((a, b) => b.views - a.views)
      .slice(0, 10);

    const trafficSources = Array.from(sourceMap.values())
      .map((s) => ({
        source: s.source,
        views: s.views,
        visitors: s.visitors.size,
      }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 10);

    const deviceSplit = Array.from(deviceMap.entries())
      .map(([device, views]) => ({
        device,
        views,
        percent: totalPageViews > 0 ? Math.round((views / totalPageViews) * 100) : 0,
      }))
      .sort((a, b) => b.views - a.views);

    const dailyTrend = Array.from(trendMap.values())
      .map((t) => ({
        date: t.date,
        views: t.views,
        uniqueVisitors: t.visitors.size,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return NextResponse.json({
      ok: true,
      range,
      summary: {
        activeNow: activeRes.count || 0,
        uniqueVisitors,
        newVisitors,
        repeatVisitors,
        totalPageViews,
        avgDurationSeconds:
          totalPageViews > 0 ? Math.round(totalDuration / totalPageViews) : 0,
        avgScrollPercent:
          totalPageViews > 0 ? Math.round(totalScroll / totalPageViews) : 0,
        whatsappClicks,
        ctaClicks,
        leadsCount,
      },
      dailyTrend,
      topPages,
      topCities,
      trafficSources,
      deviceSplit,
      recentVisitors,
    });
  } catch (err) {
    console.error('Admin Analytics API Error:', err);
    return NextResponse.json(
      { ok: false, error: err?.message || 'Failed to load analytics.' },
      { status: 500 }
    );
  }
}
