'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Send,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  Mail,
} from 'lucide-react';
import { WHATSAPP_NUMBER, buildCrmLinks } from '../../lib/spcCatalog';
import { identifyLeadVisitor, trackEvent } from '../../lib/analytics';
import styles from './SpcWorkspace.module.css';

export default function SpcContactSalesForm({
  crmOrigin,
  plans,
  activeCycleMonths,
  defaultUsers = 10,
  defaultBranches = 1,
}) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    users: String(defaultUsers || 10),
    branches: String(defaultBranches || 1),
    planId: 'growth_plus',
    message: '',
    website: '', // honeypot field — humans never touch this
  });

  const [touchedCalculatorFields, setTouchedCalculatorFields] = useState({
    users: false,
    branches: false,
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null); // { kind: 'rate_limit' | 'error', text: string }
  const [confirmation, setConfirmation] = useState(null); // { code, name, planLabel }

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      users: touchedCalculatorFields.users ? prev.users : String(defaultUsers || 1),
      branches: touchedCalculatorFields.branches ? prev.branches : String(defaultBranches || 1),
    }));
  }, [defaultUsers, defaultBranches, touchedCalculatorFields.users, touchedCalculatorFields.branches]);

  const validate = () => {
    const errs = {};
    if (!form.name.trim() || form.name.trim().length < 2) {
      errs.name = 'Please enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) {
      errs.email = 'Please enter a valid work email address.';
    }
    const digits = form.phone.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 15) {
      errs.phone = 'Please enter a valid 10–15 digit phone or WhatsApp number.';
    }
    if (!form.company.trim() || form.company.trim().length < 2) {
      errs.company = 'Please enter your company or organisation name.';
    }
    const parsedUsers = Math.round(Number(form.users));
    if (!Number.isFinite(parsedUsers) || parsedUsers < 1 || parsedUsers > 100000) {
      errs.users = 'Enter at least 1 user.';
    }
    const parsedBranches = Math.round(Number(form.branches));
    if (!Number.isFinite(parsedBranches) || parsedBranches < 1 || parsedBranches > 10000) {
      errs.branches = 'Enter at least 1 active branch (HQ counts as 1).';
    }
    return errs;
  };

  const selectedPlanLabel = () => {
    if (form.planId === 'custom') return 'Custom Modules (À-la-carte)';
    if (form.planId === 'hybrid') return 'Hybrid (Plan + Add-ons)';
    if (form.planId === 'demo') return 'Live Product Demo / Consultation';
    const match = plans.find((p) => p.id === form.planId);
    return match ? match.name : form.planId;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError(null);

    const errs = validate();
    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    // Silent client-side honeypot short-circuit only happens server-side too; send payload as-is
    setSubmitting(true);
    const { enquiryApi } = buildCrmLinks(crmOrigin);

    const payload = {
      name: form.name.trim(),
      fullName: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      company: form.company.trim(),
      companyName: form.company.trim(),
      users: Math.max(1, Math.round(Number(form.users) || 1)),
      branches: Math.max(1, Math.round(Number(form.branches) || 1)),
      billingMonths: activeCycleMonths,
      planInterest: form.planId,
      planId: form.planId,
      message: form.message.trim(),
      source: 'https://supujacreations.com/spc-workspace',
      website: form.website, // honeypot
    };

    try {
      const res = await fetch(enquiryApi, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (res.status === 429) {
        const retryAfter = res.headers.get('Retry-After');
        let serverMsg = '';
        try {
          const data = await res.json();
          serverMsg = data?.error || data?.message || '';
        } catch {
          serverMsg = '';
        }
        setSubmitError({
          kind: 'rate_limit',
          text:
            serverMsg ||
            `Too many enquiries submitted recently. Please wait ${
              retryAfter ? `${retryAfter} seconds` : 'a short while'
            } before trying again, or reach us directly on WhatsApp.`,
        });
        return;
      }

      const contentType = String(res.headers.get('content-type') || '').toLowerCase();
      let data = null;
      if (contentType.includes('application/json')) {
        try {
          data = await res.json();
        } catch {
          data = null;
        }
      }

      if (!res.ok) {
        setSubmitError({
          kind: 'error',
          text:
            data?.error ||
            data?.message ||
            'Could not submit your enquiry right now. Your details are saved above — please retry shortly or message us directly on WhatsApp.',
        });
        return;
      }

      if (!data) {
        setSubmitError({
          kind: 'error',
          text: 'The enquiry desk returned an unexpected response. Please connect directly on WhatsApp or email sales@supujacreations.com so nothing is missed.',
        });
        return;
      }

      const enquiryCode =
        data.enquiryCode ||
        data.enquiry_code ||
        data.referenceCode ||
        data.reference_code ||
        data.code ||
        data.reference ||
        data.leadId ||
        data.id ||
        null;

      const resolvedLeadId = enquiryCode ? String(enquiryCode) : '';

      try {
        localStorage.setItem('supuja_lead_submitted_at', String(Date.now()));
      } catch {}

      trackEvent('generate_lead', {
        form_type: 'spc_contact_sales_form',
        lead_id: resolvedLeadId,
        plan_id: form.planId,
        plan_label: selectedPlanLabel(),
        users: payload.users,
        branches: payload.branches,
        billing_months: activeCycleMonths,
      });

      identifyLeadVisitor({
        leadId: resolvedLeadId || `SPC-ENQ-${Date.now()}`,
        name: form.name.trim(),
        phone: form.phone.trim(),
      });

      setConfirmation({
        code: resolvedLeadId || null,
        name: form.name.trim(),
        planLabel: selectedPlanLabel(),
      });
    } catch {
      setSubmitError({
        kind: 'error',
        text: 'Unable to reach the SPC Workspace enquiry service right now. Please send your request directly on WhatsApp or email sales@supujacreations.com.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    `Hello SuPuja Creations, I want to talk to sales about SPC Workspace.\nPlan: ${selectedPlanLabel()}\nUsers: ${form.users} · Active Branches: ${form.branches}${
      form.company ? `\nCompany: ${form.company}` : ''
    }${form.name ? `\nName: ${form.name}` : ''}${form.phone ? `\nPhone: ${form.phone}` : ''}`
  )}`;

  if (confirmation) {
    return (
      <div className={styles.formCard} id="contact-sales">
        <div className={styles.successCard}>
          <div className={styles.successIcon}>
            <CheckCircle2 size={30} color="#10b981" />
          </div>
          <h3 className={styles.formTitle}>Enquiry Received</h3>
          <p className={styles.formSubtitle} style={{ marginBottom: '0.4rem' }}>
            Thank you, <strong style={{ color: '#f8fafc' }}>{confirmation.name}</strong>. Our sales team has received your request for{' '}
            <strong style={{ color: '#fde68a' }}>{confirmation.planLabel}</strong>.
          </p>

          {confirmation.code && (
            <div className={styles.enquiryCodeBox}>
              <span className={styles.enquiryCodeLabel}>Confirmation Enquiry Code</span>
              <span className={styles.enquiryCodeValue}>{confirmation.code}</span>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: '0.85rem' }}>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className={styles.ctaSecondaryDark}
              style={{ width: '100%' }}
            >
              <MessageCircle size={16} color="#10b981" />
              Follow Up on WhatsApp
            </a>
            <button
              type="button"
              onClick={() => {
                setConfirmation(null);
                setForm((prev) => ({ ...prev, message: '', website: '' }));
              }}
              className={styles.actionBtn}
              style={{ width: '100%' }}
            >
              Send Another Enquiry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.formCard} id="contact-sales">
      <h3 className={styles.formTitle}>Contact Sales / Book Live Demo</h3>
      <p className={styles.formSubtitle}>
        Ask about multi-branch rollout, Custom/Hybrid pricing, migration, or schedule a guided walkthrough.
      </p>

      {submitError && (
        <div
          role="alert"
          className={`${styles.formAlertError} ${
            submitError.kind === 'rate_limit' ? styles.formAlertWarn : ''
          }`}
        >
          <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '0.1rem' }} />
          <div>
            <div>{submitError.text}</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '0.45rem' }}>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noreferrer"
                style={{ color: '#6ee7b7', fontWeight: 700, textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
              >
                <MessageCircle size={13} /> WhatsApp Sales
              </a>
              <a
                href="mailto:sales@supujacreations.com"
                style={{ color: '#fde68a', fontWeight: 700, textDecoration: 'underline', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
              >
                <Mail size={13} /> sales@supujacreations.com
              </a>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        {/* Honeypot anti-spam trap */}
        <div className={styles.honeypot} aria-hidden="true">
          <label htmlFor="spc-enquiry-website">Company Website</label>
          <input
            id="spc-enquiry-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={form.website}
            onChange={(e) => setForm((prev) => ({ ...prev, website: e.target.value }))}
          />
        </div>

        <div className={styles.formGrid2}>
          <div className={styles.formField}>
            <label htmlFor="spc-name" className={styles.formLabel}>
              Full Name *
            </label>
            <input
              id="spc-name"
              type="text"
              required
              placeholder="Your name"
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              className={styles.formControl}
              aria-invalid={Boolean(fieldErrors.name)}
            />
            {fieldErrors.name && <span className={styles.formErrorText}>{fieldErrors.name}</span>}
          </div>

          <div className={styles.formField}>
            <label htmlFor="spc-phone" className={styles.formLabel}>
              Phone / WhatsApp *
            </label>
            <input
              id="spc-phone"
              type="tel"
              required
              placeholder="+91 98765 43210"
              value={form.phone}
              onChange={(e) => setForm((prev) => ({ ...prev, phone: e.target.value }))}
              className={styles.formControl}
              aria-invalid={Boolean(fieldErrors.phone)}
            />
            {fieldErrors.phone && <span className={styles.formErrorText}>{fieldErrors.phone}</span>}
          </div>
        </div>

        <div className={styles.formGrid2}>
          <div className={styles.formField}>
            <label htmlFor="spc-email" className={styles.formLabel}>
              Work Email *
            </label>
            <input
              id="spc-email"
              type="email"
              required
              placeholder="you@company.com"
              value={form.email}
              onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
              className={styles.formControl}
              aria-invalid={Boolean(fieldErrors.email)}
            />
            {fieldErrors.email && <span className={styles.formErrorText}>{fieldErrors.email}</span>}
          </div>

          <div className={styles.formField}>
            <label htmlFor="spc-company" className={styles.formLabel}>
              Company Name *
            </label>
            <input
              id="spc-company"
              type="text"
              required
              placeholder="Organisation name"
              value={form.company}
              onChange={(e) => setForm((prev) => ({ ...prev, company: e.target.value }))}
              className={styles.formControl}
              aria-invalid={Boolean(fieldErrors.company)}
            />
            {fieldErrors.company && <span className={styles.formErrorText}>{fieldErrors.company}</span>}
          </div>
        </div>

        <div className={styles.formGrid2}>
          <div className={styles.formField}>
            <label htmlFor="spc-users" className={styles.formLabel}>
              Users
            </label>
            <input
              id="spc-users"
              type="number"
              min="1"
              max="100000"
              value={form.users}
              onChange={(e) => {
                setTouchedCalculatorFields((prev) => ({ ...prev, users: true }));
                setForm((prev) => ({ ...prev, users: e.target.value }));
              }}
              className={styles.formControl}
            />
            {fieldErrors.users && <span className={styles.formErrorText}>{fieldErrors.users}</span>}
          </div>

          <div className={styles.formField}>
            <label htmlFor="spc-branches" className={styles.formLabel}>
              Active Branches (incl. HQ)
            </label>
            <input
              id="spc-branches"
              type="number"
              min="1"
              max="10000"
              value={form.branches}
              onChange={(e) => {
                setTouchedCalculatorFields((prev) => ({ ...prev, branches: true }));
                setForm((prev) => ({ ...prev, branches: e.target.value }));
              }}
              className={styles.formControl}
            />
            {fieldErrors.branches && <span className={styles.formErrorText}>{fieldErrors.branches}</span>}
          </div>
        </div>

        <div className={styles.formField}>
          <label htmlFor="spc-plan" className={styles.formLabel}>
            Plan Interest
          </label>
          <select
            id="spc-plan"
            value={form.planId}
            onChange={(e) => setForm((prev) => ({ ...prev, planId: e.target.value }))}
            className={styles.formControl}
          >
            <option value="demo">General Enquiry / Live Demo</option>
            {plans.map((plan) => (
              <option key={plan.id} value={plan.id}>
                {plan.name}{plan.popular ? ' (Popular)' : ''}
              </option>
            ))}
            <option value="custom">Custom Modules (À-la-carte)</option>
            <option value="hybrid">Hybrid (Plan + Add-ons)</option>
          </select>
        </div>

        <div className={styles.formField}>
          <label htmlFor="spc-message" className={styles.formLabel}>
            Workflow Requirements (Optional)
          </label>
          <textarea
            id="spc-message"
            rows={3}
            placeholder="Share your team setup, modules needed, or demo preference..."
            value={form.message}
            onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))}
            className={styles.formControl}
            style={{ resize: 'vertical' }}
          />
        </div>

        <button type="submit" disabled={submitting} className={styles.submitBtn}>
          <Send size={16} />
          {submitting ? 'Submitting Enquiry...' : 'Submit Sales Enquiry'}
        </button>

        <div className={styles.formFooterHint}>
          By submitting, you acknowledge our{' '}
          <Link href="/privacy-policy">Privacy Policy</Link> and{' '}
          <Link href="/terms-and-conditions">Terms &amp; Conditions</Link>.
        </div>
      </form>
    </div>
  );
}
