'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  FileSpreadsheet,
  Cpu,
  Globe,
  Link2,
  GitBranch,
  Factory,
  MapPin,
  MessageSquare,
  BarChart3,
  FileText,
  CheckCircle2,
  Check,
  ArrowRight,
  ShieldCheck,
  Clock,
  Layers,
  Users,
  Smartphone,
  Mail,
  Award,
  Terminal,
  ArrowUpRight,
  Zap,
  Megaphone,
  Sparkles,
  Monitor,
  Building2,
  WifiOff,
  Calculator,
  TrendingUp,
  Handshake,
  Truck,
  PhoneCall,
  Bot,
} from 'lucide-react';
import { services } from '../data/servicesData';
import { projects } from '../data/projectsData';
import {
  getPlanCycleAmounts,
  formatInrFromPaise,
  formatBranchLimit,
  getFirstTrialPlan,
  getCatalogFingerprint,
  fetchPublishedSpcCatalogClient,
  computePlanStandaloneMonthlyPaise,
  buildCrmLinks,
} from '../lib/spcCatalog';
import ContactForm from './ContactForm';
import RoiCalculator from './RoiCalculator';
import InteractiveFlowHub from './InteractiveFlowHub';
import SpcDemoModal from './spc-workspace/SpcDemoModal';

const SPC_PILLAR_TILES = [
  { num: '01', title: 'Sales CRM & Pan-India Leads', icon: 'TrendingUp' },
  { num: '02', title: 'Dealer & Channel Network', icon: 'Handshake' },
  { num: '03', title: '13-Stage Orders & Complaints', icon: 'Truck' },
  { num: '04', title: 'Cloud Calling & AI Voice', icon: 'PhoneCall' },
  { num: '05', title: 'AI Chat & Knowledge Base (RAG)', icon: 'Bot' },
  { num: '06', title: 'Field Force & Live GPS Radar', icon: 'MapPin' },
  { num: '07', title: 'Attendance, Payroll & ATS', icon: 'Users' },
  { num: '08', title: 'GST Billing & WhatsApp Hub', icon: 'MessageSquare' },
];

const HOME_PREVIEW_PLAN_IDS = ['starter', 'growth_plus', 'infinite'];

const HOME_HIGHLIGHT_KEYS = {
  starter: ['SMART_CHECKLIST', 'ATTENDANCE', 'TASK_DELEGATION', 'TASK_PLANNER'],
  growth_plus: ['LEADS_WITH_CALLING', 'WHATSAPP_OFFICIAL', 'DAILY_ORDER_FOLLOWUP', 'COMPLAINT_MANAGEMENT', 'AUDIT', 'FULL'],
  infinite: ['FIELD_FORCE', 'PAYROLL_SALARY', 'FINANCE_GST', 'AI_SUITE', 'AI_VOICE_CALL_CENTER'],
};

function getModeStyle(mode) {
  if (mode === 'Live') {
    return {
      background: 'rgba(250, 204, 21, 0.16)',
      border: '1px solid rgba(250, 204, 21, 0.48)',
      color: '#fde047',
    };
  }
  if (mode === 'Geo') {
    return {
      background: 'rgba(56, 189, 248, 0.16)',
      border: '1px solid rgba(56, 189, 248, 0.45)',
      color: '#7dd3fc',
    };
  }
  if (mode === 'Optional') {
    return {
      background: 'rgba(148, 163, 184, 0.18)',
      border: '1px solid rgba(148, 163, 184, 0.45)',
      color: '#e2e8f0',
    };
  }
  return {
    background: 'rgba(16, 185, 129, 0.16)',
    border: '1px solid rgba(52, 211, 153, 0.45)',
    color: '#6ee7b7',
  };
}

export default function HomeClient({ initialCatalog, crmOrigin }) {
  const [happyClientsCount, setHappyClientsCount] = useState('31+');
  const [catalog, setCatalog] = useState(initialCatalog);

  const [demoModal, setDemoModal] = useState({
    isOpen: false,
    planSummary: 'SPC Workspace — Live Demo',
    message: '',
  });

  useEffect(() => {
    const baseDate = new Date('2026-08-15T00:00:00Z').getTime();
    const now = new Date().getTime();
    const daysPassed = Math.max(0, Math.floor((now - baseDate) / (1000 * 60 * 60 * 24)));
    const dynamicAddon = Math.floor(daysPassed / 4);
    const totalCount = 31 + dynamicAddon;
    setHappyClientsCount(`${totalCount}+`);
  }, []);

  useEffect(() => {
    if (initialCatalog) {
      setCatalog((prev) =>
        getCatalogFingerprint(prev) === getCatalogFingerprint(initialCatalog) ? prev : initialCatalog
      );
    }
  }, [initialCatalog]);

  // Quiet background refresh on CORS-allowed production origins (localhost/previews use SSR ISR 60s)
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const host = window.location.hostname;
    const isCorsAllowedOrigin =
      host === 'supujacreations.com' ||
      host === 'www.supujacreations.com' ||
      window.location.origin === crmOrigin;
    if (!isCorsAllowedOrigin) return undefined;

    let active = true;
    fetchPublishedSpcCatalogClient(crmOrigin).then((fresh) => {
      if (!active || !fresh) return;
      setCatalog((prev) =>
        getCatalogFingerprint(prev) === getCatalogFingerprint(fresh) ? prev : fresh
      );
    });
    return () => {
      active = false;
    };
  }, [crmOrigin]);

  const {
    source,
    revision = 0,
    isPreview = false,
    cycles = [],
    plans = [],
    featuredPlans = [],
    features = [],
    lowestPlanMonthlyPaise,
    highestPlanMonthlyPaise,
  } = catalog;

  const featureMap = useMemo(
    () => Object.fromEntries(features.map((f) => [f.key, f])),
    [features]
  );

  // Pick the highest-discount recurring cycle (Yearly) for the homepage preview cards
  const previewCycle = useMemo(() => {
    if (cycles.length === 0) return { id: 'yearly', label: 'Yearly', months: 12, discountPct: 20 };
    return (
      cycles.find((c) => Number(c.months) === 12) ||
      cycles[cycles.length - 1]
    );
  }, [cycles]);

  const firstTrialPlan = useMemo(
    () => getFirstTrialPlan(featuredPlans, plans),
    [featuredPlans, plans]
  );

  const firstTrialLinks = useMemo(
    () =>
      firstTrialPlan
        ? buildCrmLinks(crmOrigin, {
            planId: firstTrialPlan.id,
            users: 1,
            branches: 1,
            months: previewCycle.months,
          })
        : null,
    [crmOrigin, firstTrialPlan, previewCycle.months]
  );

  const previewPlans = useMemo(() => {
    const picked = HOME_PREVIEW_PLAN_IDS.map((id) =>
      plans.find((p) => p.canonicalId === id || p.id === id)
    ).filter(Boolean);
    if (picked.length === 3) return picked;
    if (featuredPlans.length >= 3) {
      return [
        featuredPlans[0],
        featuredPlans.find((p) => p.popular) || featuredPlans[Math.floor(featuredPlans.length / 2)],
        featuredPlans[featuredPlans.length - 1],
      ].filter((p, idx, arr) => p && arr.findIndex((x) => x.id === p.id) === idx);
    }
    return plans.slice(0, 3);
  }, [plans, featuredPlans]);

  const lowPriceStr = formatInrFromPaise(lowestPlanMonthlyPaise);
  const highPriceStr = formatInrFromPaise(highestPlanMonthlyPaise);

  const syncChipLabel =
    source === 'live'
      ? isPreview
        ? `Live Synced (Preview) • ${lowPriceStr}–${highPriceStr}/u/mo`
        : revision > 0
          ? `Live Synced · Rev #${revision} • ${lowPriceStr}–${highPriceStr}/u/mo`
          : `Live Synced • ${lowPriceStr}–${highPriceStr}/u/mo`
      : `Plans from ${lowPriceStr}–${highPriceStr}/u/mo`;

  const openDemo = (planSummary, message = '') => {
    setDemoModal({
      isOpen: true,
      planSummary,
      message,
    });
  };

  const getIcon = (iconName, size = 26) => {
    switch (iconName) {
      case 'Users':
        return <Users size={size} color="#f5d77f" />;
      case 'FileText':
        return <FileText size={size} color="#f5d77f" />;
      case 'Layers':
        return <Layers size={size} color="#f5d77f" />;
      case 'ShieldCheck':
        return <ShieldCheck size={size} color="#f5d77f" />;
      case 'Award':
        return <Award size={size} color="#f5d77f" />;
      case 'Terminal':
        return <Terminal size={size} color="#f5d77f" />;
      case 'Megaphone':
        return <Megaphone size={size} color="#f5d77f" />;
      case 'FileSpreadsheet':
        return <FileSpreadsheet size={size} color="#f5d77f" />;
      case 'Cpu':
        return <Cpu size={size} color="#f5d77f" />;
      case 'Globe':
        return <Globe size={size} color="#f5d77f" />;
      case 'Link2':
        return <Link2 size={size} color="#f5d77f" />;
      case 'GitBranch':
        return <GitBranch size={size} color="#f5d77f" />;
      case 'Factory':
        return <Factory size={size} color="#f5d77f" />;
      case 'MapPin':
        return <MapPin size={size} color="#f5d77f" />;
      case 'MessageSquare':
        return <MessageSquare size={size} color="#f5d77f" />;
      case 'BarChart3':
        return <BarChart3 size={size} color="#f5d77f" />;
      case 'TrendingUp':
        return <TrendingUp size={size} color="#f5d77f" />;
      case 'Handshake':
        return <Handshake size={size} color="#f5d77f" />;
      case 'Truck':
        return <Truck size={size} color="#f5d77f" />;
      case 'PhoneCall':
        return <PhoneCall size={size} color="#f5d77f" />;
      case 'Bot':
        return <Bot size={size} color="#f5d77f" />;
      default:
        return <Zap size={size} color="#f5d77f" />;
    }
  };

  return (
    <div style={{ position: 'relative' }}>
      {/* AMBIENT GOLD GLOWS */}
      <div
        className="ambient-glow"
        style={{ top: '4%', left: '8%', width: '450px', height: '450px', background: 'rgba(212, 175, 55, 0.12)' }}
      />
      <div
        className="ambient-glow"
        style={{ top: '32%', right: '5%', width: '450px', height: '450px', background: 'rgba(245, 215, 127, 0.08)' }}
      />
      <div
        className="ambient-glow"
        style={{ bottom: '15%', left: '15%', width: '500px', height: '500px', background: 'rgba(184, 134, 11, 0.09)' }}
      />

      {/* HERO SECTION */}
      <section style={{ position: 'relative', zIndex: 1, padding: '5rem var(--site-gutter) 3.5rem var(--site-gutter)', maxWidth: 'var(--site-max-width)', width: '100%', margin: '0 auto' }}>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', maxWidth: '1160px', margin: '0 auto' }}>
          {/* Status Badge */}
          <div className="page-badge">
            <Sparkles size={14} color="#f5d77f" />
            <span>ENTERPRISE BUSINESS OS (SPC WORKSPACE) • FMS &amp; MIS AUTOMATION</span>
          </div>

          {/* Brand Name & Logo: SIDE BY SIDE */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', flexWrap: 'nowrap', gap: '1.1rem', marginBottom: '0.85rem' }}>
            <img
              src="/supuja-logo.png"
              alt="SuPuja Creations Logo"
              style={{
                height: '66px',
                width: 'auto',
                objectFit: 'contain',
                flexShrink: 0,
                filter: 'drop-shadow(0 4px 18px rgba(212, 175, 55, 0.5))',
              }}
            />
            <h1
              style={{
                fontSize: 'clamp(2.2rem, 5.5vw, 4rem)',
                fontWeight: 800,
                lineHeight: 1.1,
                letterSpacing: '-0.02em',
                margin: 0,
                color: '#ffffff',
                display: 'inline-flex',
                alignItems: 'center',
                whiteSpace: 'nowrap',
                gap: '0.55rem',
              }}
            >
              <span>SuPuja</span>
              <span className="gold-gradient-text">Creations</span>
            </h1>
          </div>

          <div
            style={{
              fontSize: 'clamp(1.2rem, 2.7vw, 1.75rem)',
              fontWeight: 700,
              color: '#f5d77f',
              marginBottom: '1.35rem',
              letterSpacing: '-0.01em',
            }}
          >
            All-in-One Enterprise Business OS &amp; Custom Automation Solutions
          </div>

          {/* Main Headline */}
          <p
            style={{
              fontSize: 'clamp(1.02rem, 1.9vw, 1.2rem)',
              color: '#e4e4e7',
              lineHeight: 1.65,
              margin: '0 0 0.9rem 0',
              maxWidth: '1040px',
              fontWeight: 400,
            }}
          >
            Run your entire business on <strong style={{ color: '#f5d77f' }}>SPC Workspace</strong> — unified CRM, Cloud Calling, Attendance, Field Force GPS, Payroll, GST Billing, WhatsApp &amp; AI across Web, Android, iOS &amp; Windows.
          </p>

          <p
            style={{
              fontSize: '0.96rem',
              color: '#a1a1aa',
              margin: '0 0 2.25rem 0',
              maxWidth: '920px',
            }}
          >
            Plus custom-engineered automation with <strong style={{ color: '#e4e4e7' }}>Google Workspace</strong>, <strong style={{ color: '#e4e4e7' }}>Apps Script</strong>, <strong style={{ color: '#e4e4e7' }}>REST APIs</strong>, multi-stage <strong style={{ color: '#e4e4e7' }}>Factory FMS</strong> &amp; executive <strong style={{ color: '#e4e4e7' }}>Looker Dashboards</strong>.
          </p>

          {/* Hero CTAs */}
          <div
            className="hero-cta-group"
            style={{ display: 'flex', flexWrap: 'wrap', gap: '0.9rem', justifyContent: 'center', marginBottom: '3.5rem' }}
          >
            {firstTrialLinks ? (
              <a
                href={firstTrialLinks.startTrial}
                target="_blank"
                rel="noreferrer"
                className="btn-primary"
              >
                <Zap size={18} />
                Start 3-Day Free Trial
                <ArrowUpRight size={15} />
              </a>
            ) : (
              <button
                type="button"
                onClick={() => openDemo('SPC Workspace — Live Demo')}
                className="btn-primary"
              >
                <Zap size={18} />
                Book a Free Live Demo
              </button>
            )}
            <Link
              href="/spc-workspace#pricing-plans"
              className="btn-secondary"
              style={{ borderColor: 'rgba(245, 215, 127, 0.5)', color: '#f5d77f' }}
            >
              <Sparkles size={17} color="#f5d77f" />
              View Plans ({lowPriceStr}–{highPriceStr})
            </Link>
            <Link href="/services" className="btn-secondary">
              <Layers size={17} color="#f5d77f" />
              Custom Services &amp; FMS
            </Link>
            <a
              href={crmOrigin}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary"
            >
              <Building2 size={17} color="#f5d77f" />
              SPC Workspace Login
              <ArrowUpRight size={15} />
            </a>
          </div>

          {/* Quick Stats Grid (Balanced 4 Columns) */}
          <div className="home-four-col-grid" style={{ width: '100%' }}>
            <div className="glass-card" style={{ padding: '1.65rem 1.15rem', textAlign: 'center' }}>
              <div style={{ fontSize: '2.45rem', fontWeight: 800, color: '#f5d77f', lineHeight: 1 }}>
                {features.length}
              </div>
              <div style={{ fontSize: '0.84rem', color: '#a1a1aa', marginTop: '0.5rem', fontWeight: 500 }}>
                Modular Features Across {plans.length} Fixed, Custom &amp; Hybrid Plans
              </div>
            </div>

            <div className="glass-card" style={{ padding: '1.65rem 1.15rem', textAlign: 'center' }}>
              <div style={{ fontSize: '2.45rem', fontWeight: 800, color: '#f5d77f', lineHeight: 1 }}>10+</div>
              <div style={{ fontSize: '0.84rem', color: '#a1a1aa', marginTop: '0.5rem', fontWeight: 500 }}>
                Years of Practical MIS &amp; Operations Track Record
              </div>
            </div>

            <div className="glass-card" style={{ padding: '1.65rem 1.15rem', textAlign: 'center' }}>
              <div style={{ fontSize: '2.45rem', fontWeight: 800, color: '#f5d77f', lineHeight: 1 }}>
                {happyClientsCount}
              </div>
              <div style={{ fontSize: '0.84rem', color: '#a1a1aa', marginTop: '0.5rem', fontWeight: 500 }}>
                Happy Clients &amp; Digitized MSME Businesses
              </div>
            </div>

            <div className="glass-card" style={{ padding: '1.65rem 1.15rem', textAlign: 'center' }}>
              <div style={{ fontSize: '2.45rem', fontWeight: 800, color: '#f5d77f', lineHeight: 1 }}>500+</div>
              <div style={{ fontSize: '0.84rem', color: '#a1a1aa', marginTop: '0.5rem', fontWeight: 500 }}>
                Custom Automations, APIs &amp; Web Workflows
              </div>
            </div>
          </div>

          {/* 5D Interactive Live Flow Hub Simulation */}
          <div style={{ width: '100%', marginTop: '3.25rem' }}>
            <InteractiveFlowHub />
          </div>
        </div>
      </section>

      {/* FLAGSHIP PRODUCT SHOWCASE: SPC WORKSPACE */}
      <section style={{ position: 'relative', zIndex: 1, padding: '1.5rem var(--site-gutter) 5rem var(--site-gutter)', maxWidth: 'var(--site-max-width)', width: '100%', margin: '0 auto' }}>
        <div
          className="glass-card"
          style={{
            padding: '2.75rem 2.25rem',
            border: '1.5px solid rgba(245, 215, 127, 0.52)',
            background: 'linear-gradient(135deg, rgba(212, 175, 55, 0.12) 0%, rgba(14, 17, 24, 0.96) 55%, rgba(184, 134, 11, 0.08) 100%)',
            marginBottom: '1.75rem',
            transformStyle: 'flat',
            backdropFilter: 'none',
          }}
        >
          <div className="home-spc-split">
            {/* Left Column */}
            <div>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.6rem', marginBottom: '1.15rem' }}>
                <div className="page-badge" style={{ marginBottom: 0 }}>
                  <Sparkles size={14} color="#f5d77f" />
                  <span>FLAGSHIP SAAS PRODUCT • WEB • ANDROID • IOS • WINDOWS</span>
                </div>

                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.32rem 0.75rem',
                    borderRadius: '999px',
                    background: source === 'live' ? 'rgba(34, 197, 94, 0.12)' : 'rgba(148, 163, 184, 0.12)',
                    border: source === 'live' ? '1px solid rgba(34, 197, 94, 0.35)' : '1px solid rgba(148, 163, 184, 0.3)',
                    color: source === 'live' ? '#86efac' : '#cbd5e1',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                  }}
                >
                  <span
                    className={source === 'live' ? 'live-pulse-dot' : undefined}
                    style={
                      source === 'live'
                        ? undefined
                        : { width: '7px', height: '7px', borderRadius: '50%', background: '#94a3b8', display: 'inline-block' }
                    }
                  />
                  {syncChipLabel}
                </span>
              </div>

              <h2
                style={{
                  fontSize: 'clamp(1.7rem, 3.5vw, 2.35rem)',
                  fontWeight: 800,
                  color: '#ffffff',
                  margin: '0 0 0.85rem 0',
                  lineHeight: 1.2,
                }}
              >
                SPC Workspace — Replace 10+ Business Apps With{' '}
                <span className="gold-gradient-text">One Unified Platform</span>
              </h2>

              <p style={{ color: '#e4e4e7', fontSize: '0.98rem', lineHeight: 1.65, margin: '0 0 1.35rem 0' }}>
                Manage Leads, Distributors, Daily Order Follow-ups, Complaints, Cloud Calling, Geo &amp; Live GPS Attendance, Field Force, Payroll, GST Billing, WhatsApp Official API, and AI Chat &amp; Voice — inside one multi-tenant isolated workspace.
              </p>

              {/* Platform + Offline Pills */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem', marginBottom: '1.65rem' }}>
                <span className="formula-pill">
                  <Globe size={14} color="#f5d77f" />
                  Web Cloud PWA
                </span>
                <span className="formula-pill">
                  <Smartphone size={14} color="#f5d77f" />
                  Android &amp; iOS Apps
                </span>
                <span className="formula-pill">
                  <Monitor size={14} color="#f5d77f" />
                  Windows Desktop
                </span>
                <span className="formula-pill" style={{ borderColor: 'rgba(34, 197, 94, 0.4)', color: '#86efac' }}>
                  <WifiOff size={14} color="#22c55e" />
                  Offline-First Sync
                </span>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem', position: 'relative', zIndex: 2 }}>
                <Link href="/spc-workspace#pricing-plans" className="btn-primary" style={{ padding: '0.72rem 1.25rem', fontSize: '0.9rem' }}>
                  Compare All {plans.length} Plans
                  <ArrowRight size={16} />
                </Link>
                <a
                  href={buildCrmLinks(crmOrigin, { months: previewCycle.months }).buildCustom}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary"
                  style={{ padding: '0.72rem 1.15rem', fontSize: '0.88rem', backdropFilter: 'none', background: 'rgba(15, 23, 42, 0.92)' }}
                >
                  <Calculator size={15} color="#f5d77f" />
                  Build Custom Plan
                </a>
                <a
                  href={crmOrigin}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-secondary"
                  style={{
                    padding: '0.72rem 1.15rem',
                    fontSize: '0.88rem',
                    borderColor: 'rgba(245, 215, 127, 0.5)',
                    color: '#fde68a',
                    backdropFilter: 'none',
                    background: 'rgba(20, 24, 34, 0.95)',
                  }}
                >
                  <Building2 size={15} color="#f5d77f" />
                  SPC Workspace Login
                  <ArrowUpRight size={14} color="#f5d77f" />
                </a>
              </div>
            </div>

            {/* Right Column: 8 Core Capabilities Grid (2 x 4) */}
            <div>
              <div style={{ fontSize: '0.74rem', fontWeight: 800, color: '#f5d77f', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.7rem' }}>
                8 Core Enterprise Pillars Inside SPC Workspace
              </div>
              <div className="spc-pillar-highlights">
                {SPC_PILLAR_TILES.map((tile) => (
                  <Link
                    key={tile.num}
                    href="/spc-workspace#pricing-plans"
                    style={{
                      textDecoration: 'none',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.65rem',
                      padding: '0.75rem 0.85rem',
                      borderRadius: '10px',
                      background: 'rgba(8, 10, 16, 0.82)',
                      border: '1px solid rgba(212, 175, 55, 0.24)',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <div
                      style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '8px',
                        background: 'rgba(212, 175, 55, 0.14)',
                        border: '1px solid rgba(212, 175, 55, 0.3)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {getIcon(tile.icon, 16)}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: '0.68rem', fontFamily: 'JetBrains Mono, monospace', color: '#f5d77f', fontWeight: 800 }}>
                        {tile.num}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: '#ffffff', fontWeight: 700, lineHeight: 1.25 }}>
                        {tile.title}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Live Synced Plans Preview (3 Balanced Cards: Starter, Growth+, Infinite) */}
        <div className="home-three-col-grid" style={{ marginBottom: '1.5rem' }}>
          {previewPlans.map((plan) => {
            const amounts = getPlanCycleAmounts(plan, previewCycle);
            const standalone = computePlanStandaloneMonthlyPaise(plan.featureKeys, featureMap);
            const isDiscounted = (amounts.discountPercent ?? previewCycle.discountPct) > 0;
            const badgeLabel = (plan.badge || '').trim() || (plan.popular ? '★ POPULAR' : '');
            const planLinks = buildCrmLinks(crmOrigin, {
              planId: plan.id,
              users: 1,
              branches: 1,
              months: previewCycle.months,
            });
            const preferredKeys = HOME_HIGHLIGHT_KEYS[plan.canonicalId] || plan.featureKeys;
            const highlightKeys = preferredKeys.filter((k) => plan.featureKeys.includes(k) && featureMap[k]);
            const displayKeys = (highlightKeys.length > 0 ? highlightKeys : plan.featureKeys.filter((k) => featureMap[k])).slice(0, 5);

            return (
              <div
                key={plan.id}
                className="glass-card"
                style={{
                  padding: '1.75rem 1.5rem',
                  display: 'flex',
                  flexDirection: 'column',
                  position: 'relative',
                  border: plan.popular
                    ? '2px solid #4f46e5'
                    : '1px solid rgba(212, 175, 55, 0.24)',
                  background: plan.popular
                    ? 'linear-gradient(175deg, rgba(79, 70, 229, 0.18) 0%, rgba(14, 17, 24, 0.98) 55%)'
                    : 'rgba(14, 17, 24, 0.9)',
                }}
              >
                {badgeLabel && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '-12px',
                      right: '16px',
                      background: '#facc15',
                      color: '#0f172a',
                      fontSize: '0.68rem',
                      fontWeight: 900,
                      padding: '0.2rem 0.65rem',
                      borderRadius: '999px',
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      boxShadow: '0 4px 12px rgba(250, 204, 21, 0.35)',
                    }}
                  >
                    {badgeLabel}
                  </div>
                )}

                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', marginBottom: '0.65rem' }}>
                  <h3 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#ffffff', margin: 0 }}>
                    {plan.name}
                  </h3>
                  <span
                    style={{
                      ...getModeStyle(plan.attendanceMode),
                      padding: '0.16rem 0.5rem',
                      borderRadius: '999px',
                      fontSize: '0.66rem',
                      fontWeight: 800,
                      textTransform: 'uppercase',
                      letterSpacing: '0.03em',
                    }}
                  >
                    {plan.attendanceMode}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '0.3rem' }}>
                  <span
                    style={{
                      fontSize: '1.85rem',
                      fontWeight: 900,
                      lineHeight: 1,
                      color: plan.popular ? '#ffffff' : '#f5d77f',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {formatInrFromPaise(amounts.effectiveMonthlyPaise)}
                  </span>
                  <span style={{ fontSize: '0.8rem', color: '#a1a1aa' }}>/ user / mo</span>
                  {isDiscounted && (
                    <span style={{ fontSize: '0.8rem', color: '#94a3b8', textDecoration: 'line-through', fontVariantNumeric: 'tabular-nums' }}>
                      {formatInrFromPaise(amounts.baseMonthlyPaise)}
                    </span>
                  )}
                </div>

                <div style={{ fontSize: '0.76rem', color: '#6ee7b7', fontWeight: 700, marginBottom: '0.65rem', fontVariantNumeric: 'tabular-nums' }}>
                  {isDiscounted
                    ? `Full ${previewCycle.label} ${formatInrFromPaise(amounts.fullCyclePaise)}/user (${amounts.discountPercent}% off)`
                    : `Billed monthly ${formatInrFromPaise(amounts.fullCyclePaise)}/user`}
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.4rem', marginBottom: '0.85rem' }}>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.32rem',
                      padding: '0.2rem 0.55rem',
                      borderRadius: '6px',
                      background: 'rgba(148, 163, 184, 0.12)',
                      border: '1px solid rgba(148, 163, 184, 0.25)',
                      color: '#e2e8f0',
                      fontSize: '0.72rem',
                      fontWeight: 700,
                    }}
                  >
                    <Building2 size={12} color="#f5d77f" />
                    {formatBranchLimit(plan.branchLimit, { includeHqSuffix: true })}
                  </span>
                  {plan.trial === true && (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        padding: '0.2rem 0.55rem',
                        borderRadius: '6px',
                        background: 'rgba(16, 185, 129, 0.12)',
                        border: '1px solid rgba(52, 211, 153, 0.35)',
                        color: '#6ee7b7',
                        fontSize: '0.7rem',
                        fontWeight: 700,
                      }}
                    >
                      3-Day Free Trial
                    </span>
                  )}
                </div>

                <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginBottom: '0.75rem', paddingBottom: '0.6rem', borderBottom: '1px solid rgba(148, 163, 184, 0.16)' }}>
                  Standalone value: <strong style={{ color: '#cbd5e1' }}>{formatInrFromPaise(standalone.userMonthlyPaise)}/u/mo</strong>
                  {standalone.companyMonthlyPaise > 0 && ` + ${formatInrFromPaise(standalone.companyMonthlyPaise)}/co`}
                </div>

                <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 1.25rem 0', display: 'flex', flexDirection: 'column', gap: '0.4rem', flex: 1 }}>
                  {displayKeys.map((key) => {
                    const feat = featureMap[key];
                    return (
                      <li key={key} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.45rem', fontSize: '0.84rem', color: '#e2e8f0', lineHeight: 1.4 }}>
                        <Check size={14} color="#10b981" strokeWidth={2.75} style={{ flexShrink: 0, marginTop: '0.18rem' }} />
                        <span>
                          {feat.label}
                          {feat.unit === 'company' ? ` (${formatInrFromPaise(feat.monthlyPaise)}/co)` : ''}
                        </span>
                      </li>
                    );
                  })}
                </ul>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: 'auto' }}>
                  <a
                    href={planLinks.buyNow}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-primary"
                    style={{
                      width: '100%',
                      padding: '0.65rem 0.9rem',
                      fontSize: '0.86rem',
                      ...(plan.popular
                        ? {
                            background: '#4f46e5',
                            color: '#ffffff',
                            borderColor: '#6366f1',
                            boxShadow: '0 4px 14px rgba(79, 70, 229, 0.4)',
                          }
                        : {}),
                    }}
                  >
                    Buy Now
                  </a>

                  {plan.trial === true && (
                    <a
                      href={planLinks.startTrial}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-secondary"
                      style={{
                        width: '100%',
                        padding: '0.55rem 0.9rem',
                        fontSize: '0.82rem',
                        borderColor: 'rgba(52, 211, 153, 0.35)',
                        color: '#6ee7b7',
                      }}
                    >
                      Start Free Trial
                    </a>
                  )}

                  <a
                    href={planLinks.customizePlan}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary"
                    style={{
                      width: '100%',
                      padding: '0.55rem 0.9rem',
                      fontSize: '0.82rem',
                    }}
                  >
                    Customize / Hybrid
                  </a>

                  {plan.trial !== true && firstTrialPlan && firstTrialLinks && (
                    <a
                      href={firstTrialLinks.startTrial}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '100%',
                        padding: '0.55rem 0.9rem',
                        borderRadius: '10px',
                        fontSize: '0.82rem',
                        fontWeight: 600,
                        textDecoration: 'none',
                        color: '#6ee7b7',
                        border: '1px dashed rgba(52, 211, 153, 0.34)',
                      }}
                    >
                      Free Trial on {firstTrialPlan.name}
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div style={{ textAlign: 'center' }}>
          <Link href="/spc-workspace#pricing-plans" className="btn-secondary" style={{ borderColor: 'rgba(245, 215, 127, 0.45)', color: '#f5d77f' }}>
            Compare All {plans.length} Plans ({lowPriceStr}–{highPriceStr}), Custom &amp; Hybrid ({features.length} Features)
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* CORE PHILOSOPHY / STRONG POSITIONING BANNER */}
      <section
        style={{
          position: 'relative',
          zIndex: 1,
          padding: '3.8rem var(--site-gutter)',
          background: 'linear-gradient(90deg, rgba(212, 175, 55, 0.08) 0%, rgba(14, 17, 24, 0.95) 50%, rgba(184, 134, 11, 0.08) 100%)',
          borderTop: '1px solid rgba(212, 175, 55, 0.2)',
          borderBottom: '1px solid rgba(212, 175, 55, 0.2)',
        }}
      >
        <div style={{ maxWidth: 'var(--site-max-width)', width: '100%', margin: '0 auto', textAlign: 'center' }}>
          <div style={{ fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: '#f5d77f', fontWeight: 700, marginBottom: '0.75rem' }}>
            Core Philosophy &amp; Differentiator
          </div>

          <blockquote
            style={{
              fontSize: 'clamp(1.35rem, 3.2vw, 2rem)',
              fontWeight: 800,
              color: '#ffffff',
              margin: '0 0 1rem 0',
              lineHeight: 1.35,
            }}
          >
            &ldquo;We do not just prepare MIS reports. We engineer and automate complete business processes.&rdquo;
          </blockquote>

          <p style={{ fontSize: '1.05rem', color: '#f5d77f', margin: '0 0 2rem 0', fontStyle: 'italic', opacity: 0.9 }}>
            (Main sirf reports nahi banata; main manual business processes ko structured digital systems mein convert karta hoon.)
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2.5rem', justifyContent: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', color: '#f8fafc', fontSize: '0.95rem' }}>
              <CheckCircle2 size={19} color="#d4af37" />
              <span>Zero Fluff, 100% Practical</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', color: '#f8fafc', fontSize: '0.95rem' }}>
              <CheckCircle2 size={19} color="#d4af37" />
              <span>Scalable Architecture</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', color: '#f8fafc', fontSize: '0.95rem' }}>
              <CheckCircle2 size={19} color="#d4af37" />
              <span>Non-Disruptive Upgrades</span>
            </div>
          </div>
        </div>
      </section>

      {/* ABOUT SNAPSHOT SECTION */}
      <section style={{ position: 'relative', zIndex: 1, padding: '5.5rem var(--site-gutter)', maxWidth: 'var(--site-max-width)', width: '100%', margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '3rem', alignItems: 'center' }}>
          <div>
            <div className="page-badge">About SuPuja Creations</div>
            <h2 style={{ fontSize: '2.4rem', fontWeight: 700, color: '#ffffff', margin: '0 0 1.5rem 0', lineHeight: 1.25 }}>
              10+ Years of Turning Messy Operations into Automated Flow
            </h2>

            <p style={{ color: '#e4e4e7', fontSize: '1.02rem', lineHeight: 1.7, marginBottom: '1.25rem' }}>
              SuPuja Creations is a specialized business automation and MIS solutions agency with over a decade of hands-on experience solving real shop-floor, corporate, and field problems.
            </p>

            <p style={{ color: '#a1a1aa', fontSize: '0.96rem', lineHeight: 1.7, marginBottom: '1.75rem' }}>
              Our core capability lies in mapping chaotic, uncoordinated operations into a disciplined step-by-step workflow (S00..S85), assigning responsible persons, defining Turnaround Times (TAT), and automating real-time bottleneck alerts.
            </p>

            <Link href="/about" className="btn-primary">
              Read Full Background &amp; Journey
              <ArrowRight size={16} />
            </Link>
          </div>

          {/* Quick Competencies Box */}
          <div className="glass-card" style={{ padding: '2.2rem 2rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#ffffff', margin: '0 0 1.25rem 0', display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <ShieldCheck size={20} color="#d4af37" />
              Core Competencies Snapshot
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
              <div style={{ display: 'flex', gap: '0.85rem' }}>
                <div style={{ background: 'rgba(212, 175, 55, 0.14)', border: '1px solid rgba(212, 175, 55, 0.3)', width: '36px', height: '36px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: '#f5d77f' }}>
                  <FileSpreadsheet size={18} />
                </div>
                <div>
                  <div style={{ fontWeight: 600, color: '#ffffff', fontSize: '0.95rem' }}>Master Data Architecture</div>
                  <div style={{ fontSize: '0.84rem', color: '#a1a1aa' }}>Unified single-source-of-truth structures for items, dealers, and BOMs.</div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.85rem' }}>
                <div style={{ background: 'rgba(212, 175, 55, 0.14)', border: '1px solid rgba(212, 175, 55, 0.3)', width: '36px', height: '36px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: '#f5d77f' }}>
                  <Clock size={18} />
                </div>
                <div>
                  <div style={{ fontWeight: 600, color: '#ffffff', fontSize: '0.95rem' }}>Turnaround Time (TAT) &amp; Escalations</div>
                  <div style={{ fontSize: '0.84rem', color: '#a1a1aa' }}>Dynamic delay identification and automated managerial escalation alerts.</div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.85rem' }}>
                <div style={{ background: 'rgba(212, 175, 55, 0.14)', border: '1px solid rgba(212, 175, 55, 0.3)', width: '36px', height: '36px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: '#f5d77f' }}>
                  <Factory size={18} />
                </div>
                <div>
                  <div style={{ fontWeight: 600, color: '#ffffff', fontSize: '0.95rem' }}>Manufacturing &amp; Job-Work Tracking</div>
                  <div style={{ fontSize: '0.84rem', color: '#a1a1aa' }}>Multi-stage machine shop workflows (Laser, CNC, Welding, Paint, Assembly).</div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.85rem' }}>
                <div style={{ background: 'rgba(212, 175, 55, 0.14)', border: '1px solid rgba(212, 175, 55, 0.3)', width: '36px', height: '36px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: '#f5d77f' }}>
                  <Users size={18} />
                </div>
                <div>
                  <div style={{ fontWeight: 600, color: '#ffffff', fontSize: '0.95rem' }}>SPC Workspace Business OS</div>
                  <div style={{ fontSize: '0.84rem', color: '#a1a1aa' }}>CRM, Cloud Calling, Attendance, Field Force GPS, Payroll, GST Billing &amp; AI.</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES PREVIEW (Balanced 4x2 Grid) */}
      <section style={{ position: 'relative', zIndex: 1, padding: '5.5rem var(--site-gutter)', background: 'rgba(10, 12, 18, 0.6)', borderTop: '1px solid rgba(212, 175, 55, 0.15)' }}>
        <div style={{ maxWidth: 'var(--site-max-width)', width: '100%', margin: '0 auto' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1.5rem', marginBottom: '3.5rem' }}>
            <div>
              <div className="page-badge">What We Deliver</div>
              <h2 style={{ fontSize: '2.4rem', fontWeight: 700, color: '#ffffff', margin: 0 }}>
                Enterprise Systems &amp; Specialized Services
              </h2>
            </div>
            <Link href="/services" className="btn-secondary" style={{ padding: '0.65rem 1.3rem', fontSize: '0.9rem' }}>
              View All Services &amp; Pricing
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="home-four-col-grid">
            {services.slice(0, 8).map((srv) => (
              <div
                key={srv.id}
                className="glass-card"
                style={{
                  padding: '1.85rem 1.55rem',
                  display: 'flex',
                  flexDirection: 'column',
                  position: 'relative',
                  borderTop: srv.popularBadge ? '3px solid #f5d77f' : '1px solid rgba(212, 175, 55, 0.2)',
                }}
              >
                {srv.popularBadge && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '-12px',
                      right: '14px',
                      background: 'linear-gradient(135deg, #d4af37, #b8860b)',
                      color: '#070a10',
                      padding: '0.2rem 0.55rem',
                      borderRadius: '6px',
                      fontSize: '0.68rem',
                      fontWeight: 800,
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      boxShadow: '0 4px 12px rgba(212, 175, 55, 0.4)',
                    }}
                  >
                    {srv.popularBadge}
                  </div>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.1rem', gap: '0.5rem' }}>
                  <div
                    style={{
                      width: '44px',
                      height: '44px',
                      borderRadius: '10px',
                      background: 'rgba(212, 175, 55, 0.14)',
                      border: '1px solid rgba(212, 175, 55, 0.35)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {getIcon(srv.iconName, 24)}
                  </div>
                  <span
                    style={{
                      fontSize: '0.72rem',
                      color: '#f5d77f',
                      background: 'rgba(212, 175, 55, 0.12)',
                      border: '1px solid rgba(212, 175, 55, 0.3)',
                      padding: '0.2rem 0.5rem',
                      borderRadius: '4px',
                      fontWeight: 700,
                      letterSpacing: '0.02em',
                    }}
                  >
                    {srv.billingType || 'Enterprise Module'}
                  </span>
                </div>

                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: '#ffffff', margin: '0 0 0.65rem 0' }}>
                  {srv.title}
                </h3>
                <p style={{ color: '#a1a1aa', fontSize: '0.88rem', lineHeight: 1.58, marginBottom: '1.25rem', flexGrow: 1 }}>
                  {srv.desc}
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '1.15rem' }}>
                  {srv.tags.slice(0, 3).map((tag, idx) => (
                    <span key={idx} className="code-tag" style={{ fontSize: '0.72rem' }}>
                      {tag}
                    </span>
                  ))}
                </div>
                <Link
                  href={`/services#${srv.id}`}
                  style={{
                    color: '#f5d77f',
                    textDecoration: 'none',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    marginTop: 'auto',
                  }}
                >
                  Explore Capabilities &amp; Pricing <ArrowRight size={14} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FMS WORKFLOW SPOTLIGHT (Balanced 4 Columns) */}
      <section style={{ position: 'relative', zIndex: 1, padding: '5.5rem var(--site-gutter)', maxWidth: 'var(--site-max-width)', width: '100%', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', maxWidth: '800px', margin: '0 auto 3.5rem auto' }}>
          <div className="page-badge">Engineering Flow Control</div>
          <h2 style={{ fontSize: '2.4rem', fontWeight: 700, color: '#ffffff', margin: '0 0 1rem 0' }}>
            Multi-Stage Business &amp; Manufacturing Flow Control (FMS)
          </h2>
          <p style={{ color: '#a1a1aa', fontSize: '1rem', lineHeight: 1.6 }}>
            Eliminating shop-floor confusion with granular Planned vs. Actual tracking, defined Target TATs, and automated delay escalation matrices.
          </p>
        </div>

        <div className="home-four-col-grid" style={{ marginBottom: '2.5rem' }}>
          <div className="fms-step">
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#f5d77f', background: 'rgba(212, 175, 55, 0.15)', border: '1px solid rgba(212, 175, 55, 0.3)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
              STAGE GROUP 1
            </span>
            <h4 style={{ margin: '0.75rem 0 0.4rem 0', color: '#ffffff', fontSize: '1.05rem' }}>Requisition &amp; Material Issue</h4>
            <p style={{ margin: 0, fontSize: '0.85rem', color: '#a1a1aa', lineHeight: 1.5 }}>
              BOM verification, raw material allocation, digital store issue slips, and stock reservation.
            </p>
          </div>

          <div className="fms-step">
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#f5d77f', background: 'rgba(212, 175, 55, 0.15)', border: '1px solid rgba(212, 175, 55, 0.3)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
              STAGE GROUP 2
            </span>
            <h4 style={{ margin: '0.75rem 0 0.4rem 0', color: '#ffffff', fontSize: '1.05rem' }}>Machining &amp; Fabrication</h4>
            <p style={{ margin: 0, fontSize: '0.85rem', color: '#a1a1aa', lineHeight: 1.5 }}>
              Laser cutting, CNC bending, rotor lathe turning, precision welding, and fixture alignment.
            </p>
          </div>

          <div className="fms-step">
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#f5d77f', background: 'rgba(212, 175, 55, 0.15)', border: '1px solid rgba(212, 175, 55, 0.3)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
              STAGE GROUP 3
            </span>
            <h4 style={{ margin: '0.75rem 0 0.4rem 0', color: '#ffffff', fontSize: '1.05rem' }}>Vendor Job-Work &amp; Heat Treat</h4>
            <p style={{ margin: 0, fontSize: '0.85rem', color: '#a1a1aa', lineHeight: 1.5 }}>
              Outward challan, external heat treatment, gear hardening, vendor SLA timer, and inward QC.
            </p>
          </div>

          <div className="fms-step">
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#f5d77f', background: 'rgba(212, 175, 55, 0.15)', border: '1px solid rgba(212, 175, 55, 0.3)', padding: '0.2rem 0.5rem', borderRadius: '4px' }}>
              STAGE GROUP 4
            </span>
            <h4 style={{ margin: '0.75rem 0 0.4rem 0', color: '#ffffff', fontSize: '1.05rem' }}>Assembly, Paint &amp; Dispatch</h4>
            <p style={{ margin: 0, fontSize: '0.85rem', color: '#a1a1aa', lineHeight: 1.5 }}>
              Gearbox fitment, blade mounting, powder coating, final QC testing, and serial dispatch.
            </p>
          </div>
        </div>

        <div style={{ textAlign: 'center' }}>
          <Link href="/fms" className="btn-primary">
            Explore Complete FMS Architecture &amp; Live Dashboard
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* BEFORE VS AFTER BUSINESS TRANSFORMATION (Balanced 3x2 Grid) */}
      <section
        style={{
          position: 'relative',
          zIndex: 1,
          padding: '5.5rem var(--site-gutter)',
          background: 'linear-gradient(180deg, rgba(8, 10, 15, 0.9) 0%, rgba(14, 17, 24, 0.98) 100%)',
          borderTop: '1px solid rgba(212, 175, 55, 0.18)',
        }}
      >
        <div style={{ maxWidth: 'var(--site-max-width)', width: '100%', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', maxWidth: '820px', margin: '0 auto 3.5rem auto' }}>
            <div className="page-badge">
              <Sparkles size={14} color="#f5d77f" />
              <span>Measurable Operational Transformation</span>
            </div>
            <h2 style={{ fontSize: 'clamp(2rem, 5vw, 2.75rem)', fontWeight: 800, color: '#ffffff', margin: '0 0 1rem 0' }}>
              Manual Chaos vs. <span className="gold-gradient-text">SuPuja Digital Flow</span>
            </h2>
            <p style={{ color: '#a1a1aa', fontSize: '1.02rem', lineHeight: 1.65 }}>
              How structured Google Workspace, Apps Script, and FMS architecture systematically eliminates operational friction, stops revenue leakages, and enforces single-owner accountability:
            </p>
          </div>

          <div className="home-three-col-grid">
            {[
              {
                title: 'Sales & Lead Pipeline',
                icon: 'Users',
                before:
                  'Leads scattered in personal WhatsApp chats, registers, and diaries. No auto-assignment; follow-ups missed and conversion rates untracked.',
                after:
                  'Centralized Multi-Channel CRM. Automatic round-robin salesperson assignment, follow-up scheduler, and daily conversion MIS.',
              },
              {
                title: 'Sales Orders & Balance Collection',
                icon: 'FileText',
                before:
                  'Orders dispatched without verifying 70% balance payment. Manual PDF creation errors, payment delays, and bad-debt disputes.',
                after:
                  '10-Step S-Order Lifecycle. Dispatch strictly locked until 30% advance & 70% balance are verified, with automated WhatsApp reminders.',
              },
              {
                title: 'Shop-Floor & Production Flow',
                icon: 'Factory',
                before:
                  'Owner must walk the factory floor or call supervisors to ask status. Bottlenecks and machine WIP delays discovered only after client complains.',
                after:
                  'Multi-Stage Manufacturing FMS. Real-time stage-by-stage Planned vs. Actual tracking with automated WhatsApp delay escalation alerts.',
              },
              {
                title: 'Purchase & Vendor Material Inward',
                icon: 'Layers',
                before:
                  'Vendor rate comparison on loose papers, duplicate POs created, and rejected materials entered into inventory without inspection.',
                after:
                  'Standardized 1-Click PO Generator. Mandatory GRN quality checklist, duplicate prevention, and automated vendor payment aging reports.',
              },
              {
                title: 'Employee Attendance & Field Tracking',
                icon: 'MapPin',
                before:
                  'Proxy attendance, buddy punch-ins, manual Excel timesheets, and zero location verification for field sales and plant staff.',
                after:
                  'Smart GPS Geofenced Attendance. Device location radius check (Inside/Outside office) + mandatory camera selfie capture (Zero Proxy).',
              },
              {
                title: 'Executive Management Visibility',
                icon: 'BarChart3',
                before:
                  'Reports prepared 2–3 days late with manual copy-paste formula errors. Owner lacks instant visibility into daily company bottlenecks.',
                after:
                  'Live Executive Looker Studio Dashboard. Real-time single-screen view of active orders, payments locked, and department scorecards.',
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="glass-card"
                style={{
                  padding: '1.8rem 1.6rem',
                  display: 'flex',
                  flexDirection: 'column',
                  background: 'rgba(14, 17, 24, 0.92)',
                  border: '1px solid rgba(212, 175, 55, 0.22)',
                  borderRadius: '14px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.65rem',
                    marginBottom: '1.25rem',
                    paddingBottom: '0.85rem',
                    borderBottom: '1px solid rgba(212, 175, 55, 0.15)',
                  }}
                >
                  <div
                    style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '8px',
                      background: 'rgba(212, 175, 55, 0.14)',
                      border: '1px solid rgba(212, 175, 55, 0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {getIcon(item.icon, 22)}
                  </div>
                  <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#ffffff', margin: 0 }}>{item.title}</h3>
                </div>

                {/* Before Box */}
                <div
                  style={{
                    background: 'rgba(239, 68, 68, 0.06)',
                    border: '1px solid rgba(239, 68, 68, 0.25)',
                    borderRadius: '10px',
                    padding: '1rem',
                    marginBottom: '1rem',
                  }}
                >
                  <div
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      color: '#fca5a5',
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      marginBottom: '0.35rem',
                    }}
                  >
                    <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#ef4444', display: 'inline-block' }} />
                    Before: Manual Chaos
                  </div>
                  <p style={{ fontSize: '0.86rem', color: '#d4d4d8', lineHeight: 1.55, margin: 0 }}>{item.before}</p>
                </div>

                {/* After Box */}
                <div
                  style={{
                    background: 'rgba(34, 197, 94, 0.06)',
                    border: '1px solid rgba(34, 197, 94, 0.3)',
                    borderRadius: '10px',
                    padding: '1rem',
                    marginTop: 'auto',
                  }}
                >
                  <div
                    style={{
                      fontSize: '0.72rem',
                      fontWeight: 800,
                      color: '#86efac',
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      marginBottom: '0.35rem',
                    }}
                  >
                    <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#22c55e', display: 'inline-block' }} />
                    After: SuPuja Automated Flow
                  </div>
                  <p style={{ fontSize: '0.86rem', color: '#fef3c7', lineHeight: 1.55, margin: 0 }}>{item.after}</p>
                </div>
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center', marginTop: '3.5rem' }}>
            <Link href="/contact" className="btn-primary">
              <Zap size={18} />
              Transform Your Business Operations
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* INTERACTIVE ROI & TIME-SAVINGS CALCULATOR */}
      <section style={{ position: 'relative', zIndex: 1, padding: '2rem var(--site-gutter) 5.5rem var(--site-gutter)', background: 'rgba(8, 10, 15, 0.98)' }}>
        <div style={{ maxWidth: 'var(--site-max-width)', width: '100%', margin: '0 auto' }}>
          <RoiCalculator />
        </div>
      </section>

      {/* FEATURED PROJECTS PREVIEW (Balanced 3 Columns) */}
      <section style={{ position: 'relative', zIndex: 1, padding: '5.5rem var(--site-gutter)', background: 'rgba(10, 12, 18, 0.6)', borderTop: '1px solid rgba(212, 175, 55, 0.15)' }}>
        <div style={{ maxWidth: 'var(--site-max-width)', width: '100%', margin: '0 auto' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: '1.5rem', marginBottom: '3.5rem' }}>
            <div>
              <div className="page-badge">Case Studies</div>
              <h2 style={{ fontSize: '2.4rem', fontWeight: 700, color: '#ffffff', margin: 0 }}>
                Featured Automation Projects
              </h2>
            </div>
            <Link href="/projects" className="btn-secondary" style={{ padding: '0.65rem 1.3rem', fontSize: '0.9rem' }}>
              View All 8 Case Studies
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="home-three-col-grid">
            {projects.slice(0, 3).map((p) => (
              <div key={p.id} className="glass-card" style={{ padding: '2.2rem 2rem', display: 'flex', flexDirection: 'column' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#f5d77f', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.5rem' }}>
                  Case Study
                </div>
                <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#ffffff', margin: '0 0 0.35rem 0' }}>{p.title}</h3>
                <div style={{ fontSize: '0.86rem', color: '#f5d77f', fontWeight: 500, marginBottom: '1.25rem' }}>{p.subtitle}</div>
                <p style={{ fontSize: '0.88rem', color: '#a1a1aa', lineHeight: 1.6, marginBottom: '1.5rem', flexGrow: 1 }}>{p.solution}</p>
                <div style={{ background: 'rgba(212, 175, 55, 0.08)', border: '1px solid rgba(212, 175, 55, 0.25)', padding: '0.75rem 1rem', borderRadius: '8px', marginBottom: '1.25rem' }}>
                  <div style={{ fontSize: '0.75rem', color: '#f5d77f', fontWeight: 700, textTransform: 'uppercase' }}>Measurable Impact</div>
                  <div style={{ fontSize: '0.85rem', color: '#fef3c7', fontWeight: 500 }}>{p.impact}</div>
                </div>
                <Link href="/projects" style={{ color: '#f5d77f', textDecoration: 'none', fontSize: '0.88rem', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                  Read full case study <ArrowRight size={14} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* QUICK INQUIRY & CONTACT SECTION */}
      <section style={{ position: 'relative', zIndex: 1, padding: '5.5rem var(--site-gutter)', maxWidth: 'var(--site-max-width)', width: '100%', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', maxWidth: '700px', margin: '0 auto 3.5rem auto' }}>
          <div className="page-badge">Direct Collaboration</div>
          <h2 style={{ fontSize: '2.4rem', fontWeight: 700, color: '#ffffff', margin: '0 0 1rem 0' }}>
            Have a Process to Automate?
          </h2>
          <p style={{ color: '#a1a1aa', fontSize: '1rem' }}>
            Whether you want SPC Workspace for your whole team, complex Google Sheets automation, manufacturing FMS, or full MIS architecture — let&apos;s build something practical.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '3rem', alignItems: 'flex-start' }}>
          {/* Quick Connect details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
            <div className="glass-card" style={{ padding: '2.2rem 2rem' }}>
              <h3 style={{ fontSize: '1.3rem', fontWeight: 700, color: '#ffffff', margin: '0 0 1.25rem 0' }}>
                Instant Connect Options
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(212, 175, 55, 0.14)', border: '1px solid rgba(212, 175, 55, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f5d77f' }}>
                    <Mail size={20} />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: '#a1a1aa', textTransform: 'uppercase', fontWeight: 600 }}>Official Email</div>
                    <a href="mailto:sales@supujacreations.com" style={{ color: '#ffffff', textDecoration: 'none', fontWeight: 600, fontSize: '0.95rem' }}>
                      sales@supujacreations.com
                    </a>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(212, 175, 55, 0.14)', border: '1px solid rgba(212, 175, 55, 0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#f5d77f' }}>
                    <MessageSquare size={20} />
                  </div>
                  <div>
                    <div style={{ fontSize: '0.75rem', color: '#a1a1aa', textTransform: 'uppercase', fontWeight: 600 }}>Phone / WhatsApp</div>
                    <a href="tel:+919988119276" style={{ color: '#ffffff', textDecoration: 'none', fontWeight: 600, fontSize: '0.95rem' }}>
                      +91 99881 19276
                    </a>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <a
                  href="https://wa.me/919988119276?text=Hello%20SuPuja%20Creations,%20I%20am%20interested%20in%20SPC%20Workspace%20and%20Business%20Automation%20services."
                  target="_blank"
                  rel="noreferrer"
                  className="btn-primary"
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  <MessageSquare size={18} />
                  Chat on WhatsApp (+91 99881 19276)
                </a>
                <button
                  type="button"
                  onClick={() => openDemo('SPC Workspace — Live Demo')}
                  className="btn-secondary"
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  <Zap size={16} color="#f5d77f" />
                  Book SPC Workspace Live Demo
                </button>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <Link href="/contact" className="btn-secondary" style={{ width: '100%', justifyContent: 'center' }}>
                Go to Dedicated Contact Page <ArrowRight size={16} />
              </Link>
              <a
                href={crmOrigin}
                target="_blank"
                rel="noreferrer"
                className="btn-secondary"
                style={{ width: '100%', justifyContent: 'center', borderColor: 'rgba(212, 175, 55, 0.45)', color: '#f5d77f' }}
              >
                <Building2 size={16} color="#f5d77f" />
                SPC Workspace Login
                <ArrowUpRight size={15} />
              </a>
            </div>
          </div>

          {/* Inquiry Form */}
          <ContactForm />
        </div>
      </section>

      {/* LIVE DEMO BOOKING MODAL */}
      <SpcDemoModal
        isOpen={demoModal.isOpen}
        onClose={() => setDemoModal((prev) => ({ ...prev, isOpen: false }))}
        initialPlanSummary={demoModal.planSummary}
        initialMessage={demoModal.message}
      />
    </div>
  );
}
