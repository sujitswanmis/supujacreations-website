'use client';

import React, { useState, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import {
  X,
  Send,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import { policyAcceptanceField } from '../data/policies';
import { promotionalConsentField } from '../data/promotionalConsent';
import InquiryConsent from './InquiryConsent';
import { identifyLeadVisitor, trackEvent } from '../lib/analytics';

const DWELL_THRESHOLD_SECONDS = 18;
const EXCLUDED_PATHS = [
  '/contact',
  '/privacy-policy',
  '/terms-and-conditions',
  '/cancellation-policy',
  '/security-policy',
];
const DISMISSED_KEY = 'supuja_dwell_popup_dismissed';
const SUBMITTED_KEY = 'supuja_lead_submitted_at';
const SUBMITTED_SUPPRESS_MS = 30 * 24 * 60 * 60 * 1000;
const WHATSAPP_NUMBER = '919988119276';

function getPageContext(pathname) {
  switch (pathname) {
    case '/spc-workspace':
      return {
        serviceLabel: 'SPC Workspace — All-in-One Business OS',
        subtitle:
          'Interested in SPC Workspace? Share your details for an instant callback, pricing breakdown, or live demo.',
      };
    case '/fms':
      return {
        serviceLabel: 'Production & Order Management System (FMS)',
        subtitle:
          'Looking to digitize your factory or sales order workflow? Share your requirement for a quick blueprint.',
      };
    case '/services':
      return {
        serviceLabel: 'Business Automation & MIS Services',
        subtitle:
          'Need custom CRM, Google Workspace, FMS, or API automation? Get a fast quote from our team.',
      };
    case '/projects':
      return {
        serviceLabel: 'Custom Enterprise Automation System',
        subtitle:
          'Want a similar automation system built for your business? Tell us what you need.',
      };
    case '/skills':
      return {
        serviceLabel: 'Google Sheets, Apps Script & Web App Development',
        subtitle:
          'Have a spreadsheet, script, or web portal requirement? Drop your details for a quick call.',
      };
    case '/about':
      return {
        serviceLabel: 'Business Process Automation Consultation',
        subtitle:
          'Let us help streamline your daily business operations. Share your requirement below.',
      };
    default:
      return {
        serviceLabel: 'SPC Workspace & Business Automation',
        subtitle:
          'Need an all-in-one Business OS or custom MIS/FMS automation? Share your details for a quick callback.',
      };
  }
}

function isRecentlySubmitted() {
  try {
    const raw = localStorage.getItem(SUBMITTED_KEY);
    if (!raw) return false;
    const ts = Number(raw);
    return Number.isFinite(ts) && Date.now() - ts < SUBMITTED_SUPPRESS_MS;
  } catch {
    return false;
  }
}

function isDismissedThisSession() {
  try {
    return sessionStorage.getItem(DISMISSED_KEY) === '1';
  } catch {
    return false;
  }
}

export default function DwellLeadPopup() {
  const pathname = usePathname() || '/';
  const [isOpen, setIsOpen] = useState(false);
  const [triggeredAtSeconds, setTriggeredAtSeconds] = useState(DWELL_THRESHOLD_SECONDS);
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    requirement: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successData, setSuccessData] = useState(null);

  const dwellRef = useRef(0);
  const isOpenRef = useRef(false);
  isOpenRef.current = isOpen;

  useEffect(() => {
    dwellRef.current = 0;

    if (EXCLUDED_PATHS.includes(pathname)) return;
    if (isDismissedThisSession() || isRecentlySubmitted()) return;

    const timer = setInterval(() => {
      if (isOpenRef.current) return;
      if (document.visibilityState !== 'visible') return;

      dwellRef.current += 1;

      if (dwellRef.current >= DWELL_THRESHOLD_SECONDS) {
        if (isDismissedThisSession() || isRecentlySubmitted()) {
          clearInterval(timer);
          return;
        }

        const otherDialogOpen = Boolean(document.querySelector('[role="dialog"]'));
        const activeTag = document.activeElement?.tagName;
        const userTyping = ['INPUT', 'TEXTAREA', 'SELECT'].includes(activeTag);
        if (otherDialogOpen || userTyping) {
          return;
        }

        clearInterval(timer);
        setTriggeredAtSeconds(dwellRef.current);
        setIsOpen(true);
        trackEvent('dwell_popup_shown', {
          page_path: pathname,
          dwell_seconds: dwellRef.current,
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [pathname]);

  const handleClose = () => {
    setIsOpen(false);
    if (!successData) {
      try {
        sessionStorage.setItem(DISMISSED_KEY, '1');
      } catch {}
      trackEvent('dwell_popup_dismissed', { page_path: pathname });
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!isOpen) return null;

  const pageContext = getPageContext(pathname);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    const trimmedName = formData.name.trim();
    const trimmedPhone = formData.phone.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedReq = formData.requirement.trim();

    if (!trimmedName || !trimmedPhone || !trimmedReq) {
      setError('Please enter your Name, Mobile Number, and Requirement.');
      return;
    }

    setSubmitting(true);
    setError('');

    const submission = new FormData(e.currentTarget);
    const composedMessage = `[Instant Dwell Popup | Page: ${pathname} | Dwell: ${triggeredAtSeconds}s]\n${trimmedReq}`;

    const payload = {
      name: trimmedName,
      phone: trimmedPhone,
      email: trimmedEmail,
      company: '',
      service: pageContext.serviceLabel,
      services: [pageContext.serviceLabel],
      message: composedMessage,
      [policyAcceptanceField]: submission.get(policyAcceptanceField),
      [promotionalConsentField]: submission.has(promotionalConsentField),
    };

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        try {
          localStorage.setItem(SUBMITTED_KEY, String(Date.now()));
        } catch {}
        trackEvent('generate_lead', {
          form_type: 'dwell_lead_popup',
          lead_id: data.leadId,
          page_path: pathname,
        });
        identifyLeadVisitor({
          leadId: data.leadId,
          name: trimmedName,
          phone: trimmedPhone,
        });
        setSuccessData({
          leadId: data.leadId,
          name: trimmedName,
          phone: trimmedPhone,
          requirement: trimmedReq,
        });
      } else {
        setError(data.error || 'Failed to submit inquiry. Please try WhatsApp.');
      }
    } catch {
      setError('Network error while submitting. Please connect directly on WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick Requirement Inquiry"
      onClick={handleClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.84)',
        backdropFilter: 'blur(12px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        zIndex: 999998,
        overflowY: 'auto',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'linear-gradient(145deg, #0c1018 0%, #141a26 100%)',
          border: '1.5px solid rgba(245, 215, 127, 0.6)',
          borderRadius: '20px',
          padding: '1.85rem 1.65rem',
          maxWidth: '500px',
          width: '100%',
          maxHeight: '92vh',
          overflowY: 'auto',
          boxShadow: '0 30px 90px rgba(0, 0, 0, 0.95), 0 0 45px rgba(212, 175, 55, 0.22)',
          position: 'relative',
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '4px',
            background: 'linear-gradient(90deg, #d4af37, #ffffff, #f5d77f, #d4af37)',
          }}
        />

        <button
          type="button"
          onClick={handleClose}
          aria-label="Close popup"
          style={{
            position: 'absolute',
            top: '1rem',
            right: '1rem',
            background: 'rgba(255, 255, 255, 0.08)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            color: '#ffffff',
            borderRadius: '50%',
            width: '34px',
            height: '34px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <X size={17} />
        </button>

        {successData ? (
          <div style={{ textAlign: 'center', padding: '0.5rem 0' }}>
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '50%',
                background: 'rgba(34, 197, 94, 0.15)',
                border: '2px solid #22c55e',
                boxShadow: '0 0 28px rgba(34, 197, 94, 0.45)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1rem auto',
              }}
            >
              <CheckCircle2 size={34} color="#22c55e" />
            </div>

            <div
              style={{
                background: 'rgba(212, 175, 55, 0.18)',
                border: '1.5px solid #f5d77f',
                borderRadius: '10px',
                padding: '0.5rem 0.95rem',
                display: 'inline-flex',
                flexDirection: 'column',
                marginBottom: '0.9rem',
              }}
            >
              <span style={{ fontSize: '0.66rem', color: '#f5d77f', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Lead Reference ID
              </span>
              <span style={{ fontSize: '1.1rem', fontWeight: 900, color: '#ffffff', fontFamily: 'JetBrains Mono, monospace' }}>
                {successData.leadId}
              </span>
            </div>

            <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#ffffff', margin: '0 0 0.45rem 0' }}>
              Request Received!
            </h3>
            <p style={{ fontSize: '0.88rem', color: '#e4e4e7', lineHeight: 1.55, margin: '0 0 1.2rem 0' }}>
              Thank you, <strong style={{ color: '#f5d77f' }}>{successData.name}</strong>! Our team will contact you shortly on <strong>{successData.phone}</strong>.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                  `Hi SuPuja Creations, I submitted a quick inquiry (Ref: ${successData.leadId}). Name: ${successData.name}, Phone: ${successData.phone}. Requirement: ${successData.requirement}`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="btn-primary"
                style={{ width: '100%' }}
              >
                <MessageCircle size={18} />
                Chat Instantly on WhatsApp
              </a>
              <button type="button" onClick={handleClose} className="btn-secondary" style={{ width: '100%' }}>
                Close Window
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="page-badge" style={{ marginBottom: '0.75rem' }}>
              <Sparkles size={13} color="#f5d77f" />
              <span>Quick 30-Second Callback</span>
            </div>
            <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#ffffff', margin: '0 0 0.35rem 0' }}>
              Share Your <span className="gold-gradient-text">Requirement</span>
            </h3>
            <p style={{ fontSize: '0.84rem', color: '#a1a1aa', margin: '0 0 1.1rem 0', lineHeight: 1.5 }}>
              {pageContext.subtitle}
            </p>

            {error && (
              <div
                style={{
                  background: 'rgba(239, 68, 68, 0.15)',
                  border: '1px solid #ef4444',
                  color: '#fca5a5',
                  padding: '0.75rem 0.9rem',
                  borderRadius: '10px',
                  marginBottom: '0.9rem',
                  fontSize: '0.82rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <AlertCircle size={17} color="#ef4444" style={{ flexShrink: 0 }} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '0.8rem', marginBottom: '0.8rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 700, color: '#f5d77f', marginBottom: '0.3rem' }}>
                    Your Name <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rajesh Verma"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="form-input"
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 700, color: '#f5d77f', marginBottom: '0.3rem' }}>
                    Mobile Number <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="e.g. +91 98765 43210"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>

              <div style={{ marginBottom: '0.8rem' }}>
                <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 700, color: '#f5d77f', marginBottom: '0.3rem' }}>
                  Email ID
                </label>
                <input
                  type="email"
                  placeholder="e.g. rajesh@company.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="form-input"
                />
              </div>

              <div style={{ marginBottom: '0.95rem' }}>
                <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 700, color: '#f5d77f', marginBottom: '0.3rem' }}>
                  Your Requirement <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="e.g. Need CRM + WhatsApp automation for 15 sales staff, or factory order FMS..."
                  value={formData.requirement}
                  onChange={(e) => setFormData({ ...formData, requirement: e.target.value })}
                  className="form-input"
                  style={{ resize: 'vertical' }}
                />
              </div>

              <InquiryConsent />

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary"
                style={{ width: '100%' }}
              >
                <Send size={17} />
                {submitting ? 'Submitting...' : 'Get Free Callback / Quote'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
