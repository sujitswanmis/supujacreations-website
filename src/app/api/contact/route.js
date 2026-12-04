import { NextResponse } from 'next/server';
import { supabase } from '../../../lib/supabase';
import { sendLeadEmailNotification } from '../../../lib/mailer';
import { inquiryPolicies, policyAcceptanceField, policyAcceptanceVersion } from '../../../data/policies';
import {
  promotionalConsentField,
  promotionalConsentNotice,
} from '../../../data/promotionalConsent';

export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const body = await req.json();
    const { name, phone, email, company, service, services, message } = body;

    if (!name || !phone) {
      return NextResponse.json(
        { error: 'Name and Phone / WhatsApp number are required.' },
        { status: 400 }
      );
    }

    if (body[policyAcceptanceField] !== policyAcceptanceVersion) {
      return NextResponse.json(
        { error: 'Please review and accept the Terms & Conditions and Privacy Policy before submitting.' },
        { status: 400 }
      );
    }

    const serviceDisplay =
      Array.isArray(services) && services.length > 0
        ? services.join(', ')
        : service || 'Google Sheets & MIS Automation';

    // Strictly Sequential Lead ID: SPC-YYYYMMDD-000001
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const datePrefix = `SPC-${year}${month}${day}`;

    let sequenceNum = 1;
    if (supabase) {
      try {
        const todayStart = `${year}-${month}-${day}T00:00:00.000Z`;
        const { count, error: countError } = await supabase
          .from('supujacreationleads')
          .select('*', { count: 'exact', head: true })
          .gte('created_at', todayStart);

        if (countError) {
          console.warn('⚠️ Daily sequence count error:', countError.message);
        } else if (typeof count === 'number') {
          sequenceNum = count + 1;
        }
      } catch (cErr) {
        console.warn('⚠️ Daily sequence count fallback:', cErr?.message || cErr);
      }
    }

    const leadId = `${datePrefix}-${String(sequenceNum).padStart(6, '0')}`;

    const contactEmail = (email || '').trim();
    const hasEmail = /^[^\s@]+@[^\s@]+$/.test(contactEmail);
    const createdAt = now.toISOString();
    const policyTitles = inquiryPolicies.map(({ title }) => title).join(' and ');
    const policyAcceptanceRecord = `Accepted ${policyTitles} (version ${policyAcceptanceVersion}) at ${createdAt}`;
    const promotionalChannels = hasEmail ? 'WhatsApp, SMS, Email, RCS, Voice Call' : 'WhatsApp, SMS, RCS, Voice Call';
    const promotionalConsentRecord = body[promotionalConsentField] === true
      ? `Promotional opt-in: ${promotionalChannels} at ${createdAt}\nConsent shown: ${promotionalConsentNotice}`
      : 'Promotional opt-in: none';
    const leadReference = `[Lead Ref: ${leadId}]`;
    const inquiryMessage = message?.trim();

    const inquiryRecord = {
      name: name.trim(),
      phone: phone.trim(),
      email: contactEmail,
      company: (company || '').trim(),
      service: serviceDisplay,
      message: [leadReference, `[${policyAcceptanceRecord}]`, `[${promotionalConsentRecord}]`, inquiryMessage]
        .filter(Boolean)
        .join('\n\n'),
      created_at: createdAt,
      status: 'new',
      lead_id: leadId,
    };

    console.log('⚡ Sequential Lead Generated:', { leadId, name: inquiryRecord.name });

    const saveToSupabase = async () => {
      if (!supabase) {
        console.warn('⚠️ Supabase client is not configured (missing URL or key).');
        return { saved: false, error: 'Supabase client not configured' };
      }

      try {
        let { error } = await supabase
          .from('supujacreationleads')
          .insert([inquiryRecord]);

        if (error && error.message && error.message.includes('lead_id')) {
          const { lead_id, ...fallbackRecord } = inquiryRecord;
          const fallbackRes = await supabase
            .from('supujacreationleads')
            .insert([fallbackRecord]);
          error = fallbackRes.error;
        }

        if (error) {
          console.error('❌ Supabase Insert Error:', error);
          return { saved: false, error: error.message || 'Supabase insert failed' };
        }

        console.log('✅ Supabase save completed for', leadId);
        return { saved: true, error: null };
      } catch (dbErr) {
        console.error('❌ Supabase Exception:', dbErr);
        return { saved: false, error: dbErr?.message || 'Supabase request failed' };
      }
    };

    const dispatchEmail = async () => {
      try {
        const mailRes = await sendLeadEmailNotification({
          ...inquiryRecord,
          message: [leadReference, inquiryMessage].filter(Boolean).join('\n\n'),
          policyAcceptanceRecord,
          promotionalConsentRecord,
          leadId,
        });
        if (!mailRes?.success) {
          const errMsg = mailRes?.error || mailRes?.reason || 'Unknown email error';
          console.error('❌ Email Dispatch Failed:', errMsg);
          return { sent: false, error: errMsg };
        }

        console.log('📧 Email dispatched for', leadId, 'MessageId:', mailRes.messageId);
        return { sent: true, error: null };
      } catch (mailErr) {
        console.error('❌ Mail Exception:', mailErr);
        return { sent: false, error: mailErr?.message || 'Email dispatch failed' };
      }
    };

    const [dbResult, emailResult] = await Promise.all([saveToSupabase(), dispatchEmail()]);

    if (!dbResult.saved && !emailResult.sent) {
      return NextResponse.json(
        {
          success: false,
          leadId,
          dbSaved: false,
          emailSent: false,
          error:
            'Could not save lead or send email notification. Please check server logs or connect directly on WhatsApp.',
          details: {
            dbError: dbResult.error,
            emailError: emailResult.error,
          },
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      leadId,
      dbSaved: dbResult.saved,
      emailSent: emailResult.sent,
      warnings: {
        dbError: dbResult.error,
        emailError: emailResult.error,
      },
      message: 'Inquiry received successfully!',
    });
  } catch (err) {
    console.error('Contact API Error:', err);
    return NextResponse.json(
      { error: 'Failed to process inquiry. Please connect directly via WhatsApp.' },
      { status: 500 }
    );
  }
}
