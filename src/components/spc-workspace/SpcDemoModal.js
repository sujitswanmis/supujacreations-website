'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  Send,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  Sparkles,
  Users,
} from 'lucide-react';
import { SPC_META } from '../../data/spcWorkspaceData';
import { policyAcceptanceField } from '../../data/policies';
import { promotionalConsentField } from '../../data/promotionalConsent';
import InquiryConsent from '../InquiryConsent';
import { identifyLeadVisitor, trackEvent } from '../../lib/analytics';

export default function SpcDemoModal({
  isOpen,
  onClose,
  initialPlanSummary = 'SPC Workspace — Live Demo',
  initialMessage = '',
  initialSeats = 10,
}) {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    company: '',
    seats: String(initialSeats || 10),
    planSummary: initialPlanSummary,
    message: initialMessage,
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successData, setSuccessData] = useState(null);

  useEffect(() => {
    if (isOpen) {
      setFormData((prev) => ({
        ...prev,
        seats: String(initialSeats || prev.seats || 10),
        planSummary: initialPlanSummary || 'SPC Workspace — Live Demo',
        message: initialMessage || prev.message,
      }));
      setError('');
      setSuccessData(null);
    }
  }, [isOpen, initialPlanSummary, initialMessage, initialSeats]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.phone.trim()) {
      setError('Please enter your Name and Phone / WhatsApp number.');
      return;
    }

    setSubmitting(true);
    setError('');

    const composedMessage = [
      `Requested Plan / Interest: ${formData.planSummary}`,
      `Team Size / Seats: ${formData.seats || 'Not specified'}`,
      formData.message ? `Notes: ${formData.message.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const submission = new FormData(e.currentTarget);
    const payload = {
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim(),
      company: formData.company.trim(),
      service: formData.planSummary || 'SPC Workspace — Live Demo',
      services: [
        'SPC Workspace — All-in-One Business OS',
        ...(formData.planSummary && formData.planSummary !== 'SPC Workspace — Live Demo'
          ? [formData.planSummary]
          : []),
      ],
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
          localStorage.setItem('supuja_lead_submitted_at', String(Date.now()));
        } catch {}
        trackEvent('generate_lead', {
          form_type: 'spc_demo_modal',
          lead_id: data.leadId,
          plan_summary: formData.planSummary,
          seats: formData.seats,
        });
        identifyLeadVisitor({
          leadId: data.leadId,
          name: formData.name.trim(),
          phone: formData.phone.trim(),
        });
        setSuccessData({
          leadId: data.leadId,
          name: formData.name.trim(),
          phone: formData.phone.trim(),
          planSummary: formData.planSummary,
          seats: formData.seats,
        });
      } else {
        setError(data.error || 'Failed to submit demo request. Please try WhatsApp.');
      }
    } catch {
      setError('Network error while submitting request. Please connect directly on WhatsApp.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Book a Free Live Demo of SPC Workspace"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.86)',
        backdropFilter: 'blur(12px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1rem',
        zIndex: 999999,
        overflowY: 'auto',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'linear-gradient(145deg, #0c1018 0%, #141a26 100%)',
          border: '1.5px solid rgba(245, 215, 127, 0.6)',
          borderRadius: '20px',
          padding: '2rem 1.75rem',
          maxWidth: '560px',
          width: '100%',
          maxHeight: '92vh',
          overflowY: 'auto',
          boxShadow: '0 30px 90px rgba(0, 0, 0, 0.95), 0 0 45px rgba(212, 175, 55, 0.25)',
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
          onClick={onClose}
          aria-label="Close modal"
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
          <div style={{ textAlign: 'center', padding: '0.75rem 0' }}>
            <div
              style={{
                width: '68px',
                height: '68px',
                borderRadius: '50%',
                background: 'rgba(34, 197, 94, 0.15)',
                border: '2px solid #22c55e',
                boxShadow: '0 0 30px rgba(34, 197, 94, 0.45)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 1.1rem auto',
              }}
            >
              <CheckCircle2 size={38} color="#22c55e" />
            </div>

            <div
              style={{
                background: 'rgba(212, 175, 55, 0.18)',
                border: '1.5px solid #f5d77f',
                borderRadius: '10px',
                padding: '0.55rem 1rem',
                display: 'inline-flex',
                flexDirection: 'column',
                marginBottom: '1rem',
              }}
            >
              <span style={{ fontSize: '0.68rem', color: '#f5d77f', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Official Demo Lead Reference ID
              </span>
              <span style={{ fontSize: '1.15rem', fontWeight: 900, color: '#ffffff', fontFamily: 'JetBrains Mono, monospace' }}>
                {successData.leadId}
              </span>
            </div>

            <h3 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#ffffff', margin: '0 0 0.5rem 0' }}>
              Live Demo Request Confirmed!
            </h3>
            <p style={{ fontSize: '0.9rem', color: '#e4e4e7', lineHeight: 1.6, margin: '0 0 1.25rem 0' }}>
              Thank you, <strong style={{ color: '#f5d77f' }}>{successData.name}</strong>! Our SPC Workspace team will reach out within <strong>15 minutes</strong> to schedule your personalized walkthrough.
            </p>

            <div
              style={{
                background: 'rgba(6, 7, 10, 0.8)',
                border: '1px solid rgba(212, 175, 55, 0.25)',
                borderRadius: '12px',
                padding: '0.9rem 1rem',
                textAlign: 'left',
                fontSize: '0.82rem',
                color: '#a1a1aa',
                marginBottom: '1.35rem',
              }}
            >
              <div style={{ marginBottom: '0.35rem' }}>
                <span>Plan / Interest: </span>
                <strong style={{ color: '#ffffff' }}>{successData.planSummary}</strong>
              </div>
              <div style={{ marginBottom: '0.35rem' }}>
                <span>Team Size: </span>
                <strong style={{ color: '#f5d77f' }}>{successData.seats} Users</strong>
              </div>
              <div>
                <span>Contact: </span>
                <strong style={{ color: '#ffffff' }}>{successData.phone}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem' }}>
              <a
                href={`https://wa.me/${SPC_META.whatsappNumber}?text=${encodeURIComponent(
                  `Hi SuPuja Creations, I booked an SPC Workspace Live Demo (Ref: ${successData.leadId}). Plan: ${successData.planSummary}, Seats: ${successData.seats}. Name: ${successData.name}, Phone: ${successData.phone}.`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="btn-primary"
                style={{ width: '100%' }}
              >
                <MessageCircle size={18} />
                Chat Instantly on WhatsApp
              </a>
              <button type="button" onClick={onClose} className="btn-secondary" style={{ width: '100%' }}>
                Close Window
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="page-badge" style={{ marginBottom: '0.85rem' }}>
              <Sparkles size={13} color="#f5d77f" />
              <span>Free Personalized Walkthrough</span>
            </div>
            <h3 style={{ fontSize: '1.45rem', fontWeight: 800, color: '#ffffff', margin: '0 0 0.4rem 0' }}>
              Book a Free Live Demo of <span className="gold-gradient-text">SPC Workspace</span>
            </h3>
            <p style={{ fontSize: '0.86rem', color: '#a1a1aa', margin: '0 0 1.25rem 0', lineHeight: 1.5 }}>
              See CRM, 13-Stage Orders, Built-in Cloud Calling, AI Copilot, and Live Field GPS in action.
            </p>

            {error && (
              <div
                style={{
                  background: 'rgba(239, 68, 68, 0.15)',
                  border: '1px solid #ef4444',
                  color: '#fca5a5',
                  padding: '0.8rem 1rem',
                  borderRadius: '10px',
                  marginBottom: '1rem',
                  fontSize: '0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <AlertCircle size={18} color="#ef4444" style={{ flexShrink: 0 }} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.9rem', marginBottom: '0.9rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#f5d77f', marginBottom: '0.35rem' }}>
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
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#f5d77f', marginBottom: '0.35rem' }}>
                    Phone / WhatsApp <span style={{ color: '#ef4444' }}>*</span>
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

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.9rem', marginBottom: '0.9rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#f5d77f', marginBottom: '0.35rem' }}>
                    Work Email
                  </label>
                  <input
                    type="email"
                    placeholder="e.g. rajesh@company.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="form-input"
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#f5d77f', marginBottom: '0.35rem' }}>
                    Company Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Bharat Agro Industries"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.9rem', marginBottom: '0.9rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#f5d77f', marginBottom: '0.35rem' }}>
                    Team Size (Users / Seats)
                  </label>
                  <div style={{ position: 'relative' }}>
                    <input
                      type="number"
                      min="1"
                      max="5000"
                      value={formData.seats}
                      onChange={(e) => setFormData({ ...formData, seats: e.target.value })}
                      className="form-input"
                    />
                  </div>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#f5d77f', marginBottom: '0.35rem' }}>
                    Selected Plan / Interest
                  </label>
                  <input
                    type="text"
                    value={formData.planSummary}
                    onChange={(e) => setFormData({ ...formData, planSummary: e.target.value })}
                    className="form-input"
                  />
                </div>
              </div>

              <div style={{ marginBottom: '1.15rem' }}>
                <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 700, color: '#f5d77f', marginBottom: '0.35rem' }}>
                  Modules or Workflow Requirements (Optional)
                </label>
                <textarea
                  rows={3}
                  placeholder="Tell us about your team (telecalling, field executives, distributors, orders, HR attendance)..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="form-input"
                  style={{ resize: 'vertical' }}
                />
              </div>

              <InquiryConsent />

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary"
                style={{ width: '100%', opacity: submitting ? 0.7 : 1 }}
              >
                <Send size={17} />
                {submitting ? 'Booking Live Demo...' : 'Confirm Free Live Demo'}
              </button>

              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.45rem', marginTop: '0.85rem', fontSize: '0.76rem', color: '#a1a1aa' }}>
                <Users size={14} color="#f5d77f" />
                <span>Need 25+ seats or white-label SaaS? Mention it above for custom enterprise pricing.</span>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
