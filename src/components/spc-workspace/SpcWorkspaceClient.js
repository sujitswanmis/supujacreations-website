'use client';

import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  CheckCircle2,
  XCircle,
  TrendingUp,
  Handshake,
  Truck,
  PhoneCall,
  Bot,
  MapPin,
  Users,
  MessageSquare,
  MessageCircle,
  Globe,
  Smartphone,
  Monitor,
  WifiOff,
  ShieldCheck,
  Building2,
  FileText,
  BarChart3,
  Factory,
  Package,
  Headphones,
  Wrench,
  Layers,
  Calculator,
  Check,
  ChevronDown,
  ArrowRight,
  Gift,
  Info,
  Zap,
  Plus,
  Minus,
  ExternalLink,
  LayoutGrid,
} from 'lucide-react';
import {
  SPC_META,
  HERO_DATA,
  IMPACT_METRICS,
  COMPARISON_SECTION,
  PRODUCT_SUITE,
  PLATFORMS_SECTION,
  SECURITY_FEATURES,
  TARGET_INDUSTRIES,
  BILLING_CYCLES,
  READY_BUNDLES,
  BUNDLE_FOOTNOTE,
  MODULAR_CATEGORIES,
  FREE_INCLUDED,
  BILLING_NOTES,
  SPC_FAQS,
  FINAL_CTA_DATA,
  getDiscountedPrice,
} from '../../data/spcWorkspaceData';
import SpcDemoModal from './SpcDemoModal';

function renderIcon(name, size = 22, color = '#f5d77f') {
  const props = { size, color };
  switch (name) {
    case 'TrendingUp':
      return <TrendingUp {...props} />;
    case 'Handshake':
      return <Handshake {...props} />;
    case 'Truck':
      return <Truck {...props} />;
    case 'PhoneCall':
      return <PhoneCall {...props} />;
    case 'Bot':
      return <Bot {...props} />;
    case 'MapPin':
      return <MapPin {...props} />;
    case 'Users':
      return <Users {...props} />;
    case 'MessageSquare':
      return <MessageSquare {...props} />;
    case 'Globe':
      return <Globe {...props} />;
    case 'Smartphone':
      return <Smartphone {...props} />;
    case 'Monitor':
      return <Monitor {...props} />;
    case 'ShieldCheck':
      return <ShieldCheck {...props} />;
    case 'Building2':
      return <Building2 {...props} />;
    case 'FileText':
      return <FileText {...props} />;
    case 'BarChart3':
      return <BarChart3 {...props} />;
    case 'Factory':
      return <Factory {...props} />;
    case 'Package':
      return <Package {...props} />;
    case 'Headphones':
      return <Headphones {...props} />;
    case 'Wrench':
      return <Wrench {...props} />;
    case 'Layers':
      return <Layers {...props} />;
    default:
      return <Zap {...props} />;
  }
}

export default function SpcWorkspaceClient({ initialPricing = null }) {
  const billingCycles = initialPricing?.billingCycles || BILLING_CYCLES;
  const readyBundles = initialPricing?.readyBundles || READY_BUNDLES;
  const modularCategories = initialPricing?.modularCategories || MODULAR_CATEGORIES;
  const lowestMonthlyRate = initialPricing?.lowestMonthlyRate ?? 79;
  const comboSavings = initialPricing?.comboSavings ?? 49;
  const isLiveSynced = Boolean(initialPricing?.isLiveSynced);
  const totalModuleCount = initialPricing?.totalModuleCount ?? 16;

  // Product Suite interactive state
  const [activePillarIndex, setActivePillarIndex] = useState(0);
  const [showAllPillars, setShowAllPillars] = useState(false);

  // Pricing interactive state
  const [billingCycleId, setBillingCycleId] = useState('yearly');
  const [pricingTab, setPricingTab] = useState('bundles'); // 'bundles' | 'calculator'
  const [seats, setSeats] = useState(10);
  const [selectedModuleIds, setSelectedModuleIds] = useState(['lead-mgmt']);

  // FAQ accordion state
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  // Demo Modal state
  const [demoModal, setDemoModal] = useState({
    isOpen: false,
    planSummary: 'SPC Workspace — Live Demo',
    message: '',
    seats: 10,
  });

  const activeCycle = useMemo(
    () => billingCycles.find((c) => c.id === billingCycleId) || billingCycles[3] || billingCycles[0],
    [billingCycles, billingCycleId]
  );

  const allModulesFlat = useMemo(
    () => modularCategories.flatMap((cat) => cat.modules),
    [modularCategories]
  );

  const leadRate = allModulesFlat.find((m) => m.id === 'lead-mgmt')?.monthly ?? 199;
  const callingRate = allModulesFlat.find((m) => m.id === 'cloud-calling')?.monthly ?? 249;
  const comboRate = allModulesFlat.find((m) => m.id === 'lead-calling-combo')?.monthly ?? 399;

  const selectedModules = useMemo(
    () => allModulesFlat.filter((m) => selectedModuleIds.includes(m.id)),
    [allModulesFlat, selectedModuleIds]
  );

  const hasBothLeadAndCallingStandalone =
    selectedModuleIds.includes('lead-mgmt') && selectedModuleIds.includes('cloud-calling');

  const calculatorSummary = useMemo(() => {
    const safeSeats = Math.max(1, Number(seats) || 1);
    const monthlyPerUser = selectedModules.reduce((acc, m) => acc + m.monthly, 0);
    const cyclePerUser = selectedModules.reduce(
      (acc, m) => acc + getDiscountedPrice(m.monthly, activeCycle.discountPct),
      0
    );
    const totalPerMonth = cyclePerUser * safeSeats;
    const totalForCycle = totalPerMonth * activeCycle.months;
    const oneTimeSetupFee = selectedModules.reduce((acc, m) => acc + (m.oneTimeSetup || 0), 0);

    return {
      safeSeats,
      monthlyPerUser,
      cyclePerUser,
      totalPerMonth,
      totalForCycle,
      oneTimeSetupFee,
      monthlySavingsPerUser: monthlyPerUser - cyclePerUser,
    };
  }, [selectedModules, seats, activeCycle]);

  const openDemo = (planSummary, message = '', customSeats = seats) => {
    setDemoModal({
      isOpen: true,
      planSummary,
      message,
      seats: customSeats,
    });
  };

  const toggleModule = (modId) => {
    setSelectedModuleIds((prev) => {
      const exists = prev.includes(modId);
      if (exists) {
        return prev.filter((id) => id !== modId);
      }
      if (modId === 'lead-calling-combo') {
        return [...prev.filter((id) => id !== 'lead-mgmt' && id !== 'cloud-calling'), 'lead-calling-combo'];
      }
      if (modId === 'lead-mgmt' || modId === 'cloud-calling') {
        return [...prev.filter((id) => id !== 'lead-calling-combo'), modId];
      }
      return [...prev, modId];
    });
  };

  const switchToLeadCallingCombo = () => {
    setSelectedModuleIds((prev) => [
      ...prev.filter((id) => id !== 'lead-mgmt' && id !== 'cloud-calling' && id !== 'lead-calling-combo'),
      'lead-calling-combo',
    ]);
  };

  const selectFullEnterpriseModules = () => {
    // Select all modules except standalone lead-mgmt & cloud-calling (prefer combo)
    const ids = allModulesFlat
      .filter((m) => m.id !== 'lead-mgmt' && m.id !== 'cloud-calling')
      .map((m) => m.id);
    setSelectedModuleIds(ids);
  };

  const buildCalculatorSummaryText = () => {
    const names = selectedModules.map((m) => m.name).join(', ');
    return (
      `Billing Cycle: ${activeCycle.label} (${activeCycle.duration}${
        activeCycle.discountPct > 0 ? ` — ${activeCycle.discountPct}% OFF` : ''
      })\n` +
      `Users / Seats: ${calculatorSummary.safeSeats}\n` +
      `Selected Modules (${selectedModules.length}): ${names || 'None'}\n` +
      `Estimated Per User: ₹${calculatorSummary.cyclePerUser}/user/mo\n` +
      `Estimated Total: ₹${calculatorSummary.totalPerMonth.toLocaleString('en-IN')}/mo` +
      (calculatorSummary.oneTimeSetupFee > 0
        ? ` + ₹${calculatorSummary.oneTimeSetupFee.toLocaleString('en-IN')} one-time WhatsApp API setup`
        : '') +
      ` (+ 18% GST)`
    );
  };

  const getWhatsAppQuoteHref = (customText) => {
    const fallbackText =
      'Hello SuPuja Creations, I want a custom quote and live demo for SPC Workspace.';
    return `https://wa.me/${SPC_META.whatsappNumber}?text=${encodeURIComponent(
      customText || fallbackText
    )}`;
  };

  const activePillar = PRODUCT_SUITE[activePillarIndex] || PRODUCT_SUITE[0];

  const pillarLiveModules = useMemo(() => {
    const codes = activePillar.relatedProcessCodes || [];
    return allModulesFlat.filter((m) => codes.includes(m.processCode));
  }, [activePillar, allModulesFlat]);

  const standardBundles = useMemo(
    () => readyBundles.filter((b) => !b.isEnterpriseBanner),
    [readyBundles]
  );

  const enterpriseBundle = useMemo(
    () => readyBundles.find((b) => b.isEnterpriseBanner) || null,
    [readyBundles]
  );

  const selectPillarInCalculator = (pillarModules) => {
    const targetIds = pillarModules.map((m) => m.id);
    // For Cloud Calling pillar, prefer the combo module if user wants CRM+Calling, otherwise keep all non-conflicting modules
    const preferredIds =
      targetIds.includes('lead-calling-combo') && targetIds.includes('cloud-calling')
        ? targetIds.filter((id) => id !== 'lead-calling-combo')
        : targetIds;

    setSelectedModuleIds((prev) => {
      const next = new Set(prev);
      for (const id of preferredIds) {
        if (id === 'lead-calling-combo') {
          next.delete('lead-mgmt');
          next.delete('cloud-calling');
          next.add(id);
        } else if (id === 'lead-mgmt' || id === 'cloud-calling') {
          next.delete('lead-calling-combo');
          next.add(id);
        } else {
          next.add(id);
        }
      }
      return Array.from(next);
    });
    setPricingTab('calculator');
    if (typeof document !== 'undefined') {
      const el = document.getElementById('pricing');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div style={{ position: 'relative' }}>
      {/* AMBIENT GOLD GLOWS */}
      <div
        className="ambient-glow"
        style={{ top: '3%', left: '6%', width: '460px', height: '460px', background: 'rgba(212, 175, 55, 0.12)' }}
      />
      <div
        className="ambient-glow"
        style={{ top: '28%', right: '4%', width: '480px', height: '480px', background: 'rgba(245, 215, 127, 0.08)' }}
      />
      <div
        className="ambient-glow"
        style={{ bottom: '18%', left: '12%', width: '480px', height: '480px', background: 'rgba(184, 134, 11, 0.09)' }}
      />

      {/* 1. HERO SECTION */}
      <section
        style={{
          position: 'relative',
          zIndex: 1,
          padding: '5rem var(--site-gutter) 3.5rem var(--site-gutter)',
          maxWidth: 'var(--site-max-width)',
          width: '100%',
          margin: '0 auto',
          textAlign: 'center',
        }}
      >
        <div style={{ maxWidth: '1140px', margin: '0 auto' }}>
          <div className="page-badge">
            <span>{HERO_DATA.badge}</span>
          </div>

          <h1
            style={{
              fontSize: 'clamp(2.15rem, 4.8vw, 3.65rem)',
              fontWeight: 800,
              lineHeight: 1.14,
              color: '#ffffff',
              margin: '0 0 1.35rem 0',
              letterSpacing: '-0.02em',
            }}
          >
            {HERO_DATA.headline}
          </h1>

          <p
            style={{
              fontSize: 'clamp(1.02rem, 1.9vw, 1.2rem)',
              color: '#e4e4e7',
              lineHeight: 1.68,
              maxWidth: '850px',
              margin: '0 auto 2.25rem auto',
            }}
          >
            {HERO_DATA.subHeadline}
          </p>

          {/* Hero CTAs */}
          <div
            className="hero-cta-group"
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.95rem',
              justifyContent: 'center',
              marginBottom: '2rem',
            }}
          >
            <button
              type="button"
              onClick={() => openDemo('SPC Workspace — Live Demo')}
              className="btn-primary"
            >
              <Zap size={18} />
              {HERO_DATA.primaryCta}
            </button>

            <a href="#pricing" className="btn-secondary">
              <Calculator size={18} color="#f5d77f" />
              {HERO_DATA.secondaryCta}
            </a>

            <a
              href={SPC_META.appUrl}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary"
              style={{ borderColor: 'rgba(212, 175, 55, 0.45)', color: '#f5d77f' }}
            >
              <Building2 size={17} color="#f5d77f" />
              SPC Workspace Login
              <ExternalLink size={14} />
            </a>
          </div>

          {/* Trust Strip */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '0.75rem 1.5rem',
              padding: '0.9rem 1.25rem',
              borderRadius: '14px',
              background: 'rgba(14, 17, 24, 0.72)',
              border: '1px solid rgba(212, 175, 55, 0.22)',
              maxWidth: '920px',
              margin: '0 auto',
            }}
          >
            {HERO_DATA.trustStrip.map((item, idx) => {
              const displayText = item.includes('Modular Pricing from')
                ? `Modular Pricing from ₹${lowestMonthlyRate}/user`
                : item;
              return (
                <div
                  key={idx}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    fontSize: '0.88rem',
                    color: '#fef3c7',
                    fontWeight: 600,
                  }}
                >
                  <CheckCircle2 size={16} color="#22c55e" />
                  <span>{displayText}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. IMPACT METRICS BAR */}
      <section
        style={{
          position: 'relative',
          zIndex: 1,
          padding: '1rem var(--site-gutter) 4.5rem var(--site-gutter)',
          maxWidth: 'var(--site-max-width)',
          width: '100%',
          margin: '0 auto',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: '1.25rem',
          }}
        >
          {IMPACT_METRICS.map((metric, idx) => (
            <div key={idx} className="stat-box">
              <div
                className="gold-gradient-text"
                style={{ fontSize: 'clamp(1.9rem, 3.5vw, 2.5rem)', fontWeight: 900, lineHeight: 1.1 }}
              >
                {metric.value}
              </div>
              <div style={{ fontSize: '0.88rem', color: '#a1a1aa', marginTop: '0.5rem', fontWeight: 500 }}>
                {metric.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. WHY BUSINESSES SWITCH (PROBLEM VS SOLUTION) */}
      <section
        style={{
          position: 'relative',
          zIndex: 1,
          padding: '5rem var(--site-gutter)',
          background: 'rgba(10, 12, 18, 0.65)',
          borderTop: '1px solid rgba(212, 175, 55, 0.16)',
          borderBottom: '1px solid rgba(212, 175, 55, 0.16)',
        }}
      >
        <div style={{ maxWidth: 'var(--site-max-width)', width: '100%', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', maxWidth: '840px', margin: '0 auto 3rem auto' }}>
            <div className="page-badge">
              <Sparkles size={14} color="#f5d77f" />
              <span>Why Businesses Switch</span>
            </div>
            <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.55rem)', fontWeight: 800, color: '#ffffff', margin: '0 0 1rem 0' }}>
              {COMPARISON_SECTION.heading}
            </h2>
            <p style={{ color: '#a1a1aa', fontSize: '1rem', lineHeight: 1.65, margin: 0 }}>
              {COMPARISON_SECTION.subtext}
            </p>
          </div>

          <div
            className="glass-card"
            style={{
              padding: '1.5rem',
              background: 'rgba(12, 15, 22, 0.92)',
              border: '1px solid rgba(212, 175, 55, 0.28)',
            }}
          >
            {/* Header Row */}
            <div className="spc-compare-row spc-compare-header">
              <div
                style={{
                  padding: '0.85rem 1.1rem',
                  borderRadius: '10px',
                  background: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.25)',
                  color: '#fca5a5',
                  fontWeight: 800,
                  fontSize: '0.86rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                }}
              >
                {COMPARISON_SECTION.leftHeader}
              </div>
              <div
                style={{
                  padding: '0.85rem 1.1rem',
                  borderRadius: '10px',
                  background: 'rgba(34, 197, 94, 0.1)',
                  border: '1px solid rgba(34, 197, 94, 0.3)',
                  color: '#86efac',
                  fontWeight: 800,
                  fontSize: '0.86rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                }}
              >
                {COMPARISON_SECTION.rightHeader}
              </div>
            </div>

            {/* Comparison Rows */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.85rem' }}>
              {COMPARISON_SECTION.rows.map((row, idx) => (
                <div key={idx} className="spc-compare-row">
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.65rem',
                      padding: '0.9rem 1.1rem',
                      borderRadius: '10px',
                      background: 'rgba(239, 68, 68, 0.05)',
                      border: '1px solid rgba(239, 68, 68, 0.18)',
                      color: '#d4d4d8',
                      fontSize: '0.92rem',
                    }}
                  >
                    <XCircle size={18} color="#ef4444" style={{ flexShrink: 0 }} />
                    <span>{row.before}</span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.65rem',
                      padding: '0.9rem 1.1rem',
                      borderRadius: '10px',
                      background: 'rgba(34, 197, 94, 0.07)',
                      border: '1px solid rgba(34, 197, 94, 0.25)',
                      color: '#fef3c7',
                      fontSize: '0.92rem',
                      fontWeight: 600,
                    }}
                  >
                    <CheckCircle2 size={18} color="#22c55e" style={{ flexShrink: 0 }} />
                    <span>{row.after}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. COMPLETE PRODUCT SUITE (CORE FEATURE SHOWCASE 01-08) */}
      <section
        id="features"
        style={{ position: 'relative', zIndex: 1, padding: '5.5rem var(--site-gutter)', maxWidth: 'var(--site-max-width)', width: '100%', margin: '0 auto' }}
      >
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: '1.25rem',
            marginBottom: '2.75rem',
          }}
        >
          <div style={{ maxWidth: '760px' }}>
            <div className="page-badge">
              <Layers size={14} color="#f5d77f" />
              <span>Complete Product Suite</span>
            </div>
            <h2 style={{ fontSize: 'clamp(1.85rem, 4vw, 2.55rem)', fontWeight: 800, color: '#ffffff', margin: '0 0 0.65rem 0' }}>
              8 Core Pillars. <span className="gold-gradient-text">30+ Integrated Modules.</span>
            </h2>
            <p style={{ color: '#a1a1aa', fontSize: '0.98rem', margin: 0 }}>
              Explore every capability inside SPC Workspace — from Pan-India Lead CRM and 13-Stage Order Pipelines to Cloud Softphone, AI Copilot, and Live GPS Field Tracking.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowAllPillars(!showAllPillars)}
            className="btn-secondary"
            style={{ padding: '0.65rem 1.15rem', fontSize: '0.86rem' }}
          >
            <LayoutGrid size={16} color="#f5d77f" />
            {showAllPillars ? 'Switch to Interactive Tabs' : 'View All 8 Modules Together'}
          </button>
        </div>

        {showAllPillars ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '1.5rem',
            }}
          >
            {PRODUCT_SUITE.map((pillar) => (
              <div
                key={pillar.id}
                id={pillar.id}
                className="glass-card"
                style={{ padding: '2rem 1.75rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem' }}>
                  <span className="code-tag" style={{ fontWeight: 800 }}>
                    {pillar.num}
                  </span>
                  <div
                    style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '10px',
                      background: 'rgba(212, 175, 55, 0.14)',
                      border: '1px solid rgba(212, 175, 55, 0.35)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {renderIcon(pillar.iconName, 22)}
                  </div>
                </div>

                <div>
                  <h3 style={{ fontSize: '1.22rem', fontWeight: 800, color: '#ffffff', margin: '0 0 0.4rem 0' }}>
                    {pillar.title}
                  </h3>
                  <p style={{ fontSize: '0.9rem', color: '#f5d77f', fontWeight: 600, margin: 0 }}>{pillar.tagline}</p>
                </div>

                <ul style={{ margin: 0, paddingLeft: '1.15rem', display: 'flex', flexDirection: 'column', gap: '0.6rem', color: '#d4d4d8', fontSize: '0.88rem', lineHeight: 1.58 }}>
                  {pillar.bullets.map((b, bIdx) => (
                    <li key={bIdx}>{b}</li>
                  ))}
                </ul>

                {Array.isArray(pillar.highlights) && pillar.highlights.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: 'auto', paddingTop: '0.5rem' }}>
                    {pillar.highlights.slice(0, 4).map((hl, hIdx) => (
                      <span key={hIdx} className="code-tag" style={{ fontSize: '0.72rem' }}>
                        {hl}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="spc-suite-grid">
            {/* Left Selector List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {PRODUCT_SUITE.map((pillar, idx) => {
                const isActive = idx === activePillarIndex;
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    onClick={() => setActivePillarIndex(idx)}
                    style={{
                      textAlign: 'left',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.85rem',
                      padding: '0.9rem 1rem',
                      borderRadius: '12px',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      background: isActive ? 'rgba(212, 175, 55, 0.16)' : 'rgba(14, 17, 24, 0.78)',
                      border: isActive ? '1px solid #f5d77f' : '1px solid rgba(212, 175, 55, 0.16)',
                      color: isActive ? '#ffffff' : '#a1a1aa',
                    }}
                  >
                    <span
                      style={{
                        fontFamily: 'JetBrains Mono, monospace',
                        fontSize: '0.78rem',
                        fontWeight: 800,
                        color: isActive ? '#000000' : '#f5d77f',
                        background: isActive ? '#f5d77f' : 'rgba(212, 175, 55, 0.14)',
                        padding: '0.25rem 0.5rem',
                        borderRadius: '6px',
                        flexShrink: 0,
                      }}
                    >
                      {pillar.num}
                    </span>
                    <span style={{ fontWeight: isActive ? 700 : 500, fontSize: '0.92rem', flex: 1 }}>
                      {pillar.shortTitle}
                    </span>
                    <ArrowRight size={15} color={isActive ? '#f5d77f' : '#52525b'} />
                  </button>
                );
              })}
            </div>

            {/* Right Active Detail Card */}
            <div
              className="glass-card"
              style={{
                padding: '2.4rem 2.2rem',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                background: 'linear-gradient(145deg, rgba(14, 17, 24, 0.96) 0%, rgba(20, 24, 34, 0.94) 100%)',
                border: '1px solid rgba(212, 175, 55, 0.35)',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', marginBottom: '1.5rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                    <div
                      style={{
                        width: '50px',
                        height: '50px',
                        borderRadius: '12px',
                        background: 'rgba(212, 175, 55, 0.16)',
                        border: '1px solid rgba(212, 175, 55, 0.4)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      {renderIcon(activePillar.iconName, 26)}
                    </div>
                    <div>
                      <div style={{ fontSize: '0.76rem', fontFamily: 'JetBrains Mono, monospace', color: '#f5d77f', fontWeight: 700 }}>
                        MODULE PILLAR {activePillar.num}
                      </div>
                      <h3 style={{ fontSize: 'clamp(1.3rem, 2.5vw, 1.65rem)', fontWeight: 800, color: '#ffffff', margin: 0 }}>
                        {activePillar.title}
                      </h3>
                    </div>
                  </div>
                </div>

                <div
                  style={{
                    padding: '0.9rem 1.15rem',
                    borderRadius: '10px',
                    background: 'rgba(212, 175, 55, 0.08)',
                    borderLeft: '3px solid #f5d77f',
                    color: '#fef3c7',
                    fontWeight: 600,
                    fontSize: '0.98rem',
                    marginBottom: '1.5rem',
                  }}
                >
                  {activePillar.tagline}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem', marginBottom: '1.5rem' }}>
                  {activePillar.bullets.map((bullet, idx) => (
                    <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                      <CheckCircle2 size={18} color="#22c55e" style={{ marginTop: '0.2rem', flexShrink: 0 }} />
                      <p style={{ margin: 0, color: '#e4e4e7', fontSize: '0.95rem', lineHeight: 1.6 }}>{bullet}</p>
                    </div>
                  ))}
                </div>

                {Array.isArray(activePillar.highlights) && activePillar.highlights.length > 0 && (
                  <div style={{ marginBottom: '1.5rem' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: 800, color: '#f5d77f', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.65rem' }}>
                      Key Capabilities Included
                    </div>
                    <div className="spc-pillar-highlights">
                      {activePillar.highlights.map((hl, hIdx) => (
                        <div
                          key={hIdx}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            padding: '0.55rem 0.75rem',
                            borderRadius: '8px',
                            background: 'rgba(10, 12, 18, 0.72)',
                            border: '1px solid rgba(212, 175, 55, 0.2)',
                            color: '#fef3c7',
                            fontSize: '0.82rem',
                            fontWeight: 600,
                          }}
                        >
                          <Check size={14} color="#22c55e" style={{ flexShrink: 0 }} />
                          <span>{hl}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {pillarLiveModules.length > 0 && (
                  <div
                    style={{
                      padding: '1rem 1.15rem',
                      borderRadius: '12px',
                      background: 'rgba(6, 7, 10, 0.72)',
                      border: '1px solid rgba(212, 175, 55, 0.25)',
                      marginBottom: '1.5rem',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.7rem' }}>
                      <span style={{ fontSize: '0.74rem', fontWeight: 800, color: '#f5d77f', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                        Live Module Pricing in This Pillar ({activeCycle.label})
                      </span>
                      <button
                        type="button"
                        onClick={() => selectPillarInCalculator(pillarLiveModules)}
                        style={{
                          background: 'none',
                          border: 'none',
                          padding: 0,
                          color: '#86efac',
                          fontSize: '0.8rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.3rem',
                        }}
                      >
                        Select in Plan Calculator <ArrowRight size={13} />
                      </button>
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
                      {pillarLiveModules.map((mod) => {
                        const discounted = getDiscountedPrice(mod.monthly, activeCycle.discountPct);
                        return (
                          <div
                            key={mod.id}
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.5rem',
                              padding: '0.42rem 0.75rem',
                              borderRadius: '8px',
                              background: 'rgba(212, 175, 55, 0.1)',
                              border: '1px solid rgba(212, 175, 55, 0.28)',
                              fontSize: '0.8rem',
                            }}
                          >
                            <span style={{ color: '#e4e4e7', fontWeight: 600 }}>{mod.name}</span>
                            <span style={{ color: '#f5d77f', fontWeight: 800 }}>
                              ₹{discounted}/u/mo
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '0.85rem',
                  paddingTop: '1.25rem',
                  borderTop: '1px solid rgba(212, 175, 55, 0.16)',
                }}
              >
                <button
                  type="button"
                  onClick={() => openDemo(`SPC Workspace — ${activePillar.title}`)}
                  className="btn-primary"
                  style={{ padding: '0.7rem 1.35rem', fontSize: '0.9rem' }}
                >
                  <Zap size={16} />
                  Book Live Demo for This Module
                </button>
                <button
                  type="button"
                  onClick={() => selectPillarInCalculator(pillarLiveModules)}
                  className="btn-secondary"
                  style={{ padding: '0.7rem 1.25rem', fontSize: '0.9rem' }}
                >
                  Add to Plan Calculator
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 5. MULTI-PLATFORM ECOSYSTEM */}
      <section
        style={{
          position: 'relative',
          zIndex: 1,
          padding: '5rem var(--site-gutter)',
          background: 'rgba(10, 12, 18, 0.6)',
          borderTop: '1px solid rgba(212, 175, 55, 0.16)',
        }}
      >
        <div style={{ maxWidth: 'var(--site-max-width)', width: '100%', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', maxWidth: '780px', margin: '0 auto 3rem auto' }}>
            <div className="page-badge">
              <Globe size={14} color="#f5d77f" />
              <span>Multi-Platform Ecosystem</span>
            </div>
            <h2 style={{ fontSize: 'clamp(1.85rem, 4vw, 2.5rem)', fontWeight: 800, color: '#ffffff', margin: 0 }}>
              {PLATFORMS_SECTION.heading}
            </h2>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))',
              gap: '1.5rem',
              marginBottom: '1.75rem',
            }}
          >
            {PLATFORMS_SECTION.items.map((plat, idx) => (
              <div key={idx} className="glass-card" style={{ padding: '2rem 1.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.15rem' }}>
                  <div
                    style={{
                      width: '48px',
                      height: '48px',
                      borderRadius: '12px',
                      background: 'rgba(212, 175, 55, 0.14)',
                      border: '1px solid rgba(212, 175, 55, 0.35)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {renderIcon(plat.iconName, 24)}
                  </div>
                  <span className="code-tag">{plat.badge}</span>
                </div>
                <h3 style={{ fontSize: '1.22rem', fontWeight: 800, color: '#ffffff', margin: '0 0 0.6rem 0' }}>
                  {plat.title}
                </h3>
                <p style={{ color: '#a1a1aa', fontSize: '0.92rem', lineHeight: 1.6, margin: 0 }}>{plat.desc}</p>
              </div>
            ))}
          </div>

          {/* Offline-First Sync Highlight */}
          <div
            className="glass-card"
            style={{
              padding: '1.4rem 1.75rem',
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              background: 'linear-gradient(90deg, rgba(212, 175, 55, 0.12) 0%, rgba(14, 17, 24, 0.94) 100%)',
              border: '1px solid rgba(245, 215, 127, 0.4)',
            }}
          >
            <div
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '10px',
                background: 'rgba(212, 175, 55, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <WifiOff size={22} color="#f5d77f" />
            </div>
            <p style={{ margin: 0, color: '#fef3c7', fontSize: '0.95rem', lineHeight: 1.55, fontWeight: 600 }}>
              ⚡ {PLATFORMS_SECTION.offlineNote}
            </p>
          </div>
        </div>
      </section>

      {/* 6. ENTERPRISE SECURITY, GOVERNANCE & SAAS READINESS */}
      <section style={{ position: 'relative', zIndex: 1, padding: '5rem var(--site-gutter)', maxWidth: 'var(--site-max-width)', width: '100%', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', maxWidth: '780px', margin: '0 auto 3rem auto' }}>
          <div className="page-badge">
            <ShieldCheck size={14} color="#f5d77f" />
            <span>Enterprise Security & Architecture</span>
          </div>
          <h2 style={{ fontSize: 'clamp(1.85rem, 4vw, 2.45rem)', fontWeight: 800, color: '#ffffff', margin: 0 }}>
            Enterprise Security, Governance & <span className="gold-gradient-text">SaaS Readiness</span>
          </h2>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: '1.5rem',
          }}
        >
          {SECURITY_FEATURES.map((sec, idx) => (
            <div key={idx} className="glass-card" style={{ padding: '1.9rem 1.65rem' }}>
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
                  marginBottom: '1rem',
                }}
              >
                {renderIcon(sec.iconName, 22)}
              </div>
              <h3 style={{ fontSize: '1.12rem', fontWeight: 800, color: '#ffffff', margin: '0 0 0.55rem 0' }}>
                {sec.title}
              </h3>
              <p style={{ color: '#a1a1aa', fontSize: '0.9rem', lineHeight: 1.6, margin: 0 }}>{sec.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 7. WHO IS SPC WORKSPACE BUILT FOR? */}
      <section
        style={{
          position: 'relative',
          zIndex: 1,
          padding: '5rem var(--site-gutter)',
          background: 'rgba(10, 12, 18, 0.6)',
          borderTop: '1px solid rgba(212, 175, 55, 0.16)',
        }}
      >
        <div style={{ maxWidth: 'var(--site-max-width)', width: '100%', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', maxWidth: '760px', margin: '0 auto 3rem auto' }}>
            <div className="page-badge">
              <Factory size={14} color="#f5d77f" />
              <span>Built for Real Indian & Global Teams</span>
            </div>
            <h2 style={{ fontSize: 'clamp(1.85rem, 4vw, 2.45rem)', fontWeight: 800, color: '#ffffff', margin: 0 }}>
              Who Is <span className="gold-gradient-text">SPC Workspace</span> Built For?
            </h2>
          </div>

          <div className="spc-industries-grid">
            {TARGET_INDUSTRIES.map((ind, idx) => (
              <div key={idx} className="glass-card spc-industry-card" style={{ padding: '1.75rem 1.5rem' }}>
                <div
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '10px',
                    background: 'rgba(212, 175, 55, 0.14)',
                    border: '1px solid rgba(212, 175, 55, 0.35)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '1rem',
                  }}
                >
                  {renderIcon(ind.iconName, 21)}
                </div>
                <h3 style={{ fontSize: '1.08rem', fontWeight: 800, color: '#ffffff', margin: '0 0 0.5rem 0' }}>
                  {ind.title}
                </h3>
                <p style={{ color: '#a1a1aa', fontSize: '0.88rem', lineHeight: 1.58, margin: 0 }}>{ind.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. PRICING & PLANS — TRANSPARENT MODULAR RATE CARD */}
      <section
        id="pricing"
        style={{ position: 'relative', zIndex: 1, padding: '5.5rem var(--site-gutter)', maxWidth: 'var(--site-max-width)', width: '100%', margin: '0 auto' }}
      >
        <div style={{ textAlign: 'center', maxWidth: '820px', margin: '0 auto 2.5rem auto' }}>
          <div className="page-badge">
            <Calculator size={14} color="#f5d77f" />
            <span>Transparent Modular Rate Card</span>
          </div>
          <h2 style={{ fontSize: 'clamp(1.9rem, 4.2vw, 2.7rem)', fontWeight: 800, color: '#ffffff', margin: '0 0 0.85rem 0' }}>
            Pay Only for What Your Team Uses. <span className="gold-gradient-text">Scale Anytime.</span>
          </h2>
          <p style={{ color: '#a1a1aa', fontSize: '1rem', lineHeight: 1.6, margin: 0 }}>
            Start with a single module or activate the complete enterprise suite. Switch modules, add seats, or upgrade billing cycles anytime as your business grows.
          </p>
          {isLiveSynced && (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                marginTop: '1rem',
                padding: '0.35rem 0.85rem',
                borderRadius: '999px',
                background: 'rgba(34, 197, 94, 0.1)',
                border: '1px solid rgba(34, 197, 94, 0.35)',
                color: '#86efac',
                fontSize: '0.78rem',
                fontWeight: 700,
              }}
            >
              <span className="live-pulse-dot" />
              <span>Live Synced with SaaS Master Pricing • {totalModuleCount} Active Modules</span>
            </div>
          )}
        </div>

        {/* Billing Cycle Selector */}
        <div
          className="glass-card"
          style={{
            padding: '1.25rem',
            marginBottom: '2rem',
            background: 'rgba(12, 15, 22, 0.9)',
          }}
        >
          <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#f5d77f', textTransform: 'uppercase', letterSpacing: '0.06em', textAlign: 'center', marginBottom: '0.85rem' }}>
            🏷️ Choose Billing Cycle & Instant Discount
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
              gap: '0.75rem',
            }}
          >
            {billingCycles.map((cycle) => {
              const isSelected = cycle.id === billingCycleId;
              return (
                <button
                  key={cycle.id}
                  type="button"
                  onClick={() => setBillingCycleId(cycle.id)}
                  style={{
                    padding: '0.85rem 1rem',
                    borderRadius: '12px',
                    cursor: 'pointer',
                    textAlign: 'left',
                    position: 'relative',
                    transition: 'all 0.2s ease',
                    background: isSelected ? 'rgba(212, 175, 55, 0.18)' : 'rgba(20, 24, 34, 0.7)',
                    border: isSelected ? '1.5px solid #f5d77f' : '1px solid rgba(212, 175, 55, 0.2)',
                    color: '#ffffff',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.4rem' }}>
                    <span style={{ fontWeight: 800, fontSize: '0.96rem', color: isSelected ? '#f5d77f' : '#ffffff' }}>
                      {cycle.label}
                    </span>
                    <span
                      style={{
                        fontSize: '0.7rem',
                        fontWeight: 800,
                        padding: '0.15rem 0.5rem',
                        borderRadius: '999px',
                        background: cycle.discountPct > 0 ? 'rgba(34, 197, 94, 0.18)' : 'rgba(255,255,255,0.08)',
                        color: cycle.discountPct > 0 ? '#86efac' : '#d4d4d8',
                      }}
                    >
                      {cycle.badge}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#a1a1aa', marginTop: '0.25rem' }}>
                    {cycle.duration} {cycle.popular ? '• Most Popular' : ''}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Pricing View Switcher */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '0.85rem',
            marginBottom: '2.25rem',
          }}
        >
          <button
            type="button"
            onClick={() => setPricingTab('bundles')}
            className={`filter-btn ${pricingTab === 'bundles' ? 'active' : ''}`}
          >
            ⭐ Recommended Ready-Made Bundles
          </button>
          <button
            type="button"
            onClick={() => setPricingTab('calculator')}
            className={`filter-btn ${pricingTab === 'calculator' ? 'active' : ''}`}
          >
            🧩 Build Your Own Plan (À La Carte Calculator)
          </button>
        </div>

        {/* TAB 1: READY-MADE BUNDLES */}
        {pricingTab === 'bundles' && (
          <div>
            <div className="spc-bundles-grid" style={{ marginBottom: '1.5rem' }}>
              {standardBundles.map((bundle) => {
                const discounted = getDiscountedPrice(bundle.monthly, activeCycle.discountPct);
                const isYearly = activeCycle.id === 'yearly';
                const yearlyCyclePct = billingCycles.find((c) => c.cycleCode === 'YEARLY')?.discountPct ?? 20;
                return (
                  <div
                    key={bundle.id}
                    className="glass-card"
                    style={{
                      padding: '1.85rem 1.45rem',
                      display: 'flex',
                      flexDirection: 'column',
                      position: 'relative',
                      border: bundle.popular
                        ? '2px solid #f5d77f'
                        : '1px solid rgba(212, 175, 55, 0.25)',
                      background: bundle.popular
                        ? 'linear-gradient(155deg, rgba(212, 175, 55, 0.14) 0%, rgba(14, 17, 24, 0.96) 65%)'
                        : 'rgba(14, 17, 24, 0.9)',
                    }}
                  >
                    {bundle.popular && (
                      <div
                        style={{
                          position: 'absolute',
                          top: '-12px',
                          right: '16px',
                          background: 'linear-gradient(135deg, #f5d77f, #d4af37)',
                          color: '#000000',
                          fontSize: '0.7rem',
                          fontWeight: 900,
                          padding: '0.2rem 0.65rem',
                          borderRadius: '6px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.04em',
                        }}
                      >
                        Most Popular
                      </div>
                    )}

                    <div style={{ fontSize: '0.74rem', color: '#f5d77f', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.35rem' }}>
                      Best for: {bundle.bestFor}
                    </div>

                    <h3 style={{ fontSize: '1.22rem', fontWeight: 800, color: '#ffffff', margin: '0 0 1rem 0' }}>
                      {bundle.name}
                    </h3>

                    <div
                      style={{
                        background: 'rgba(6, 7, 10, 0.72)',
                        border: '1px solid rgba(212, 175, 55, 0.22)',
                        borderRadius: '12px',
                        padding: '0.95rem',
                        marginBottom: '1.2rem',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.45rem', flexWrap: 'wrap' }}>
                        <span className="gold-gradient-text" style={{ fontSize: '1.85rem', fontWeight: 900, lineHeight: 1, whiteSpace: 'nowrap' }}>
                          ₹{discounted.toLocaleString('en-IN')}
                        </span>
                        <span style={{ fontSize: '0.8rem', color: '#a1a1aa', whiteSpace: 'nowrap' }}>/ user / mo</span>
                        {activeCycle.discountPct > 0 && (
                          <span style={{ fontSize: '0.8rem', color: '#71717a', textDecoration: 'line-through', whiteSpace: 'nowrap' }}>
                            ₹{bundle.monthly.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#86efac', marginTop: '0.35rem', fontWeight: 600 }}>
                        {isYearly
                          ? `Yearly ${yearlyCyclePct}% OFF Rate • ₹${bundle.yearly.toLocaleString('en-IN')}/user/mo`
                          : activeCycle.discountPct > 0
                            ? `${activeCycle.label} (${activeCycle.discountPct}% OFF) • Monthly: ₹${bundle.monthly}`
                            : `Standard Monthly Rate • Yearly (${yearlyCyclePct}% OFF): ₹${bundle.yearly}`}
                      </div>
                    </div>

                    <div style={{ flex: 1, marginBottom: '1.4rem' }}>
                      <div style={{ fontSize: '0.72rem', color: '#a1a1aa', textTransform: 'uppercase', fontWeight: 700, marginBottom: '0.45rem' }}>
                        What’s Included
                      </div>
                      <p style={{ fontSize: '0.86rem', color: '#e4e4e7', lineHeight: 1.58, margin: 0 }}>
                        {bundle.included}
                      </p>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', marginTop: 'auto' }}>
                      <button
                        type="button"
                        onClick={() =>
                          openDemo(
                            `SPC Workspace — ${bundle.name} (${activeCycle.label})`,
                            `Interested in ${bundle.name} bundle at ₹${discounted}/user/mo (${activeCycle.label} billing).`
                          )
                        }
                        className="btn-primary"
                        style={{ width: '100%', padding: '0.7rem 1rem', fontSize: '0.88rem' }}
                      >
                        Book Live Demo
                      </button>
                      <a
                        href={getWhatsAppQuoteHref(
                          `Hello SuPuja Creations, I want a quote for SPC Workspace "${bundle.name}" bundle (${activeCycle.label} billing — ₹${discounted}/user/mo).`
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-secondary"
                        style={{ width: '100%', padding: '0.62rem 1rem', fontSize: '0.84rem' }}
                      >
                        <MessageCircle size={15} color="#22c55e" />
                        Get Quote on WhatsApp
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>

            {enterpriseBundle && (() => {
              const entDiscounted = getDiscountedPrice(enterpriseBundle.monthly, activeCycle.discountPct);
              const isYearly = activeCycle.id === 'yearly';
              const yearlyCyclePct = billingCycles.find((c) => c.cycleCode === 'YEARLY')?.discountPct ?? 20;
              return (
                <div
                  className="glass-card"
                  style={{
                    padding: '2rem 2.25rem',
                    marginBottom: '1.25rem',
                    border: '1.5px solid rgba(245, 215, 127, 0.5)',
                    background: 'linear-gradient(135deg, rgba(212, 175, 55, 0.14) 0%, rgba(14, 17, 24, 0.96) 55%, rgba(184, 134, 11, 0.08) 100%)',
                  }}
                >
                  <div className="spc-enterprise-card">
                    <div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.6rem', marginBottom: '0.7rem' }}>
                        <span className="code-tag" style={{ fontWeight: 800 }}>
                          FLAGSHIP FULL SUITE
                        </span>
                        <span style={{ fontSize: '0.76rem', color: '#f5d77f', fontWeight: 700, textTransform: 'uppercase' }}>
                          Best for: {enterpriseBundle.bestFor}
                        </span>
                      </div>

                      <h3 style={{ fontSize: 'clamp(1.35rem, 2.5vw, 1.7rem)', fontWeight: 800, color: '#ffffff', margin: '0 0 0.65rem 0' }}>
                        {enterpriseBundle.name}
                      </h3>

                      <p style={{ fontSize: '0.92rem', color: '#e4e4e7', lineHeight: 1.6, margin: '0 0 1rem 0' }}>
                        {enterpriseBundle.included}
                      </p>

                      {Array.isArray(enterpriseBundle.includedTags) && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                          {enterpriseBundle.includedTags.map((tag, tIdx) => (
                            <span
                              key={tIdx}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '0.3rem',
                                fontSize: '0.76rem',
                                fontWeight: 600,
                                color: '#fef3c7',
                                background: 'rgba(6, 7, 10, 0.72)',
                                border: '1px solid rgba(212, 175, 55, 0.25)',
                                padding: '0.28rem 0.6rem',
                                borderRadius: '6px',
                              }}
                            >
                              <Check size={12} color="#22c55e" />
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div
                      style={{
                        background: 'rgba(6, 7, 10, 0.82)',
                        border: '1px solid rgba(212, 175, 55, 0.3)',
                        borderRadius: '14px',
                        padding: '1.35rem',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem', flexWrap: 'wrap' }}>
                        <span className="gold-gradient-text" style={{ fontSize: '2.1rem', fontWeight: 900, lineHeight: 1, whiteSpace: 'nowrap' }}>
                          ₹{entDiscounted.toLocaleString('en-IN')}
                        </span>
                        <span style={{ fontSize: '0.84rem', color: '#a1a1aa', whiteSpace: 'nowrap' }}>/ user / mo</span>
                        {activeCycle.discountPct > 0 && (
                          <span style={{ fontSize: '0.84rem', color: '#71717a', textDecoration: 'line-through', whiteSpace: 'nowrap' }}>
                            ₹{enterpriseBundle.monthly.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '0.78rem', color: '#86efac', marginTop: '0.4rem', fontWeight: 600 }}>
                        {isYearly
                          ? `Yearly ${yearlyCyclePct}% OFF Rate • ₹${enterpriseBundle.yearly.toLocaleString('en-IN')}/user/mo`
                          : activeCycle.discountPct > 0
                            ? `${activeCycle.label} (${activeCycle.discountPct}% OFF) • Monthly: ₹${enterpriseBundle.monthly}`
                            : `Standard Monthly Rate • Yearly (${yearlyCyclePct}% OFF): ₹${enterpriseBundle.yearly}`}
                      </div>
                      {enterpriseBundle.customDealNote && (
                        <div style={{ fontSize: '0.78rem', color: '#f5d77f', marginTop: '0.3rem', fontWeight: 700, marginBottom: '1.1rem' }}>
                          ({enterpriseBundle.customDealNote} for 25+ seats & white-label)
                        </div>
                      )}

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                        <button
                          type="button"
                          onClick={() =>
                            openDemo(
                              `SPC Workspace — ${enterpriseBundle.name} (${activeCycle.label})`,
                              `Interested in ${enterpriseBundle.name} at ₹${entDiscounted}/user/mo (${activeCycle.label} billing).`
                            )
                          }
                          className="btn-primary"
                          style={{ width: '100%', padding: '0.75rem 1rem', fontSize: '0.9rem' }}
                        >
                          <Zap size={16} />
                          Book Enterprise Demo
                        </button>
                        <a
                          href={getWhatsAppQuoteHref(
                            `Hello SuPuja Creations, I want a custom quote for SPC Workspace "${enterpriseBundle.name}" (${activeCycle.label} billing — ₹${entDiscounted}/user/mo).`
                          )}
                          target="_blank"
                          rel="noreferrer"
                          className="btn-secondary"
                          style={{ width: '100%', padding: '0.65rem 1rem', fontSize: '0.85rem' }}
                        >
                          <MessageCircle size={15} color="#22c55e" />
                          Get Custom Enterprise Quote
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            <p style={{ textAlign: 'center', fontSize: '0.84rem', color: '#a1a1aa', margin: '0 0 2.5rem 0' }}>
              {BUNDLE_FOOTNOTE}
            </p>
          </div>
        )}

        {/* TAB 2: BUILD YOUR OWN PLAN (INTERACTIVE À LA CARTE CALCULATOR) */}
        {pricingTab === 'calculator' && (
          <div style={{ marginBottom: '2.5rem' }}>
            {/* Controls Bar */}
            <div
              className="glass-card"
              style={{
                padding: '1.25rem 1.5rem',
                marginBottom: '1.5rem',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: 700, color: '#f5d77f' }}>Team Size (Seats):</span>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                  <button
                    type="button"
                    aria-label="Decrease seats"
                    onClick={() => setSeats((s) => Math.max(1, (Number(s) || 1) - 1))}
                    className="btn-secondary"
                    style={{ padding: '0.4rem 0.65rem' }}
                  >
                    <Minus size={14} />
                  </button>
                  <input
                    type="number"
                    min="1"
                    max="5000"
                    value={seats}
                    onChange={(e) => setSeats(Math.max(1, Number(e.target.value) || 1))}
                    className="form-input"
                    style={{ width: '78px', textAlign: 'center', padding: '0.45rem 0.5rem', fontWeight: 800 }}
                  />
                  <button
                    type="button"
                    aria-label="Increase seats"
                    onClick={() => setSeats((s) => (Number(s) || 1) + 1)}
                    className="btn-secondary"
                    style={{ padding: '0.4rem 0.65rem' }}
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  {[5, 10, 25, 50].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setSeats(preset)}
                      style={{
                        padding: '0.32rem 0.65rem',
                        borderRadius: '6px',
                        fontSize: '0.76rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        background: Number(seats) === preset ? '#d4af37' : 'rgba(255,255,255,0.06)',
                        color: Number(seats) === preset ? '#000000' : '#d4d4d8',
                        border: '1px solid rgba(212, 175, 55, 0.3)',
                      }}
                    >
                      {preset} Users
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={selectFullEnterpriseModules}
                  className="btn-secondary"
                  style={{ padding: '0.5rem 0.9rem', fontSize: '0.8rem' }}
                >
                  Select All Modules
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedModuleIds([])}
                  className="btn-secondary"
                  style={{ padding: '0.5rem 0.9rem', fontSize: '0.8rem', color: '#fca5a5' }}
                >
                  Clear All
                </button>
              </div>
            </div>

            {/* Smart Combo Tip Banner */}
            {hasBothLeadAndCallingStandalone && comboSavings > 0 && (
              <div
                style={{
                  background: 'rgba(212, 175, 55, 0.16)',
                  border: '1px solid #f5d77f',
                  borderRadius: '12px',
                  padding: '0.95rem 1.25rem',
                  marginBottom: '1.5rem',
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.85rem',
                }}
              >
                <div style={{ fontSize: '0.9rem', color: '#fef3c7', fontWeight: 600 }}>
                  💡 You selected Lead Management (₹{leadRate}) + Cloud Calling (₹{callingRate}). Switch to the{' '}
                  <strong style={{ color: '#f5d77f' }}>Combo Plan (₹{comboRate}/mo)</strong> and save ₹{comboSavings}/user/month!
                </div>
                <button
                  type="button"
                  onClick={switchToLeadCallingCombo}
                  className="btn-primary"
                  style={{ padding: '0.5rem 1rem', fontSize: '0.82rem' }}
                >
                  Switch to Combo & Save ₹{comboSavings}/user
                </button>
              </div>
            )}

            <div className="spc-calc-grid">
              {/* Left: 4 Modular Categories */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
                {modularCategories.map((category) => (
                  <div key={category.id} className="glass-card" style={{ padding: '1.65rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem', marginBottom: '1.1rem' }}>
                      <div
                        style={{
                          width: '36px',
                          height: '36px',
                          borderRadius: '8px',
                          background: 'rgba(212, 175, 55, 0.14)',
                          border: '1px solid rgba(212, 175, 55, 0.3)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {renderIcon(category.iconName, 19)}
                      </div>
                      <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: '#ffffff', margin: 0 }}>
                        {category.title}
                      </h3>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      {category.modules.map((mod) => {
                        const isChecked = selectedModuleIds.includes(mod.id);
                        const discounted = getDiscountedPrice(mod.monthly, activeCycle.discountPct);
                        return (
                          <div
                            key={mod.id}
                            role="checkbox"
                            aria-checked={isChecked}
                            tabIndex={0}
                            onClick={() => toggleModule(mod.id)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                toggleModule(mod.id);
                              }
                            }}
                            style={{
                              display: 'flex',
                              alignItems: 'flex-start',
                              justifyContent: 'space-between',
                              gap: '1rem',
                              padding: '1rem',
                              borderRadius: '12px',
                              cursor: 'pointer',
                              transition: 'all 0.2s ease',
                              background: isChecked ? 'rgba(212, 175, 55, 0.14)' : 'rgba(10, 12, 18, 0.72)',
                              border: isChecked ? '1px solid #f5d77f' : '1px solid rgba(212, 175, 55, 0.16)',
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', flex: 1 }}>
                              <div
                                style={{
                                  width: '20px',
                                  height: '20px',
                                  borderRadius: '5px',
                                  marginTop: '0.15rem',
                                  flexShrink: 0,
                                  border: isChecked ? '1px solid #f5d77f' : '1px solid rgba(255,255,255,0.28)',
                                  background: isChecked ? '#d4af37' : 'transparent',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                }}
                              >
                                {isChecked && <Check size={14} color="#000000" strokeWidth={3} />}
                              </div>

                              <div>
                                <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '0.45rem' }}>
                                  <span style={{ fontWeight: 700, color: '#ffffff', fontSize: '0.94rem' }}>
                                    {mod.name}
                                  </span>
                                  {mod.isCombo && (
                                    <span className="code-tag" style={{ fontSize: '0.68rem', padding: '0.12rem 0.45rem' }}>
                                      COMBO DEAL
                                    </span>
                                  )}
                                  {mod.isCustomAdded && (
                                    <span
                                      style={{
                                        fontSize: '0.68rem',
                                        padding: '0.12rem 0.45rem',
                                        borderRadius: '5px',
                                        background: 'rgba(34, 197, 94, 0.14)',
                                        border: '1px solid rgba(34, 197, 94, 0.38)',
                                        color: '#86efac',
                                        fontWeight: 700,
                                      }}
                                    >
                                      NEW
                                    </span>
                                  )}
                                  {mod.oneTimeSetup && (
                                    <span
                                      style={{
                                        fontSize: '0.68rem',
                                        padding: '0.12rem 0.45rem',
                                        borderRadius: '5px',
                                        background: 'rgba(56, 189, 248, 0.14)',
                                        border: '1px solid rgba(56, 189, 248, 0.35)',
                                        color: '#7dd3fc',
                                        fontWeight: 700,
                                      }}
                                    >
                                      + ₹{mod.oneTimeSetup.toLocaleString('en-IN')} one-time setup
                                    </span>
                                  )}
                                </div>
                                <div style={{ fontSize: '0.82rem', color: '#a1a1aa', marginTop: '0.28rem', lineHeight: 1.5 }}>
                                  {mod.features}
                                </div>
                              </div>
                            </div>

                            <div style={{ textAlign: 'right', flexShrink: 0 }}>
                              <div style={{ fontWeight: 800, color: '#f5d77f', fontSize: '1.05rem' }}>
                                ₹{discounted}
                                <span style={{ fontSize: '0.72rem', color: '#a1a1aa', fontWeight: 500 }}>/u/mo</span>
                              </div>
                              {activeCycle.discountPct > 0 ? (
                                <div style={{ fontSize: '0.72rem', color: '#71717a', textDecoration: 'line-through' }}>
                                  ₹{mod.monthly}/mo
                                </div>
                              ) : (
                                <div style={{ fontSize: '0.72rem', color: '#86efac' }}>Yearly: ₹{mod.yearly}</div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {/* Right: Sticky Live Plan Summary */}
              <div className="spc-sticky-summary">
                <div
                  className="glass-card"
                  style={{
                    padding: '1.75rem 1.5rem',
                    border: '1.5px solid rgba(245, 215, 127, 0.55)',
                    background: 'linear-gradient(155deg, rgba(16, 20, 30, 0.98) 0%, rgba(10, 12, 18, 0.98) 100%)',
                  }}
                >
                  <div style={{ fontSize: '0.74rem', color: '#f5d77f', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '0.35rem' }}>
                    Your Custom SPC Workspace Plan
                  </div>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#ffffff', margin: '0 0 1rem 0' }}>
                    {selectedModules.length} {selectedModules.length === 1 ? 'Module' : 'Modules'} • {calculatorSummary.safeSeats} Users
                  </h3>

                  <div
                    style={{
                      background: 'rgba(6, 7, 10, 0.78)',
                      border: '1px solid rgba(212, 175, 55, 0.22)',
                      borderRadius: '12px',
                      padding: '1rem',
                      marginBottom: '1rem',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', color: '#a1a1aa', marginBottom: '0.4rem' }}>
                      <span>Billing Cycle:</span>
                      <strong style={{ color: '#ffffff' }}>
                        {activeCycle.label} ({activeCycle.discountPct > 0 ? `${activeCycle.discountPct}% OFF` : 'Standard'})
                      </strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', color: '#a1a1aa', marginBottom: '0.4rem' }}>
                      <span>Rate per User / Month:</span>
                      <strong style={{ color: '#f5d77f' }}>₹{calculatorSummary.cyclePerUser.toLocaleString('en-IN')}</strong>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', color: '#a1a1aa', marginBottom: '0.4rem' }}>
                      <span>Monthly Total ({calculatorSummary.safeSeats} users):</span>
                      <strong style={{ color: '#ffffff' }}>₹{calculatorSummary.totalPerMonth.toLocaleString('en-IN')}/mo</strong>
                    </div>
                    {activeCycle.months > 1 && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.84rem', color: '#a1a1aa', marginBottom: '0.4rem' }}>
                        <span>{activeCycle.label} Billed ({activeCycle.months} mos):</span>
                        <strong style={{ color: '#86efac' }}>₹{calculatorSummary.totalForCycle.toLocaleString('en-IN')}</strong>
                      </div>
                    )}
                    {calculatorSummary.oneTimeSetupFee > 0 && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: '#7dd3fc', paddingTop: '0.4rem', borderTop: '1px dashed rgba(255,255,255,0.12)' }}>
                        <span>One-Time WhatsApp API Setup:</span>
                        <strong>+ ₹{calculatorSummary.oneTimeSetupFee.toLocaleString('en-IN')}</strong>
                      </div>
                    )}
                  </div>

                  {selectedModules.length > 0 ? (
                    <div style={{ maxHeight: '165px', overflowY: 'auto', marginBottom: '1rem', paddingRight: '0.25rem' }}>
                      {selectedModules.map((m) => (
                        <div
                          key={m.id}
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            fontSize: '0.8rem',
                            color: '#d4d4d8',
                            padding: '0.3rem 0',
                            borderBottom: '1px solid rgba(255,255,255,0.06)',
                          }}
                        >
                          <span>{m.name}</span>
                          <span style={{ color: '#f5d77f', fontWeight: 700 }}>
                            ₹{getDiscountedPrice(m.monthly, activeCycle.discountPct)}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div style={{ fontSize: '0.84rem', color: '#fca5a5', marginBottom: '1rem' }}>
                      Select at least 1 module from the left to calculate your custom plan.
                    </div>
                  )}

                  <div style={{ fontSize: '0.74rem', color: '#71717a', marginBottom: '1rem' }}>
                    *Exclusive of 18% GST. Includes all FREE core platform features.
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                    <button
                      type="button"
                      disabled={selectedModules.length === 0}
                      onClick={() =>
                        openDemo(
                          `Custom Plan (${selectedModules.length} Modules, ${activeCycle.label})`,
                          buildCalculatorSummaryText(),
                          calculatorSummary.safeSeats
                        )
                      }
                      className="btn-primary"
                      style={{ width: '100%', opacity: selectedModules.length === 0 ? 0.6 : 1 }}
                    >
                      <Zap size={16} />
                      Book Demo with This Plan
                    </button>

                    <a
                      href={getWhatsAppQuoteHref(
                        `Hello SuPuja Creations, I built a custom SPC Workspace plan:\n\n${buildCalculatorSummaryText()}`
                      )}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-secondary"
                      style={{ width: '100%' }}
                    >
                      <MessageCircle size={16} color="#22c55e" />
                      Get Custom Quote on WhatsApp
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Included FREE with Every Active Subscription */}
        <div
          className="glass-card"
          style={{
            padding: '2rem',
            marginBottom: '1.5rem',
            border: '1px solid rgba(34, 197, 94, 0.35)',
            background: 'linear-gradient(135deg, rgba(34, 197, 94, 0.06) 0%, rgba(14, 17, 24, 0.94) 100%)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', marginBottom: '1.15rem' }}>
            <Gift size={22} color="#22c55e" />
            <h3 style={{ fontSize: '1.22rem', fontWeight: 800, color: '#ffffff', margin: 0 }}>
              Included FREE with Every Active Subscription
            </h3>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '0.85rem',
            }}
          >
            {FREE_INCLUDED.map((item, idx) => (
              <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.55rem', fontSize: '0.9rem', color: '#fef3c7' }}>
                <CheckCircle2 size={17} color="#22c55e" style={{ marginTop: '0.2rem', flexShrink: 0 }} />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Billing & Tax Notes */}
        <div
          className="glass-card"
          style={{
            padding: '1.75rem 2rem',
            background: 'rgba(12, 15, 22, 0.85)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
            <Info size={19} color="#f5d77f" />
            <h3 style={{ fontSize: '1.08rem', fontWeight: 800, color: '#ffffff', margin: 0 }}>
              Billing & Tax Notes
            </h3>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.1rem' }}>
            {BILLING_NOTES.map((note, idx) => (
              <div key={idx} style={{ fontSize: '0.88rem', color: '#a1a1aa', lineHeight: 1.55 }}>
                <strong style={{ color: '#f5d77f' }}>{note.title}: </strong>
                <span>{note.detail}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. FREQUENTLY ASKED QUESTIONS */}
      <section
        style={{
          position: 'relative',
          zIndex: 1,
          padding: '4.5rem var(--site-gutter)',
          background: 'rgba(10, 12, 18, 0.6)',
          borderTop: '1px solid rgba(212, 175, 55, 0.16)',
        }}
      >
        <div style={{ maxWidth: '1120px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <div className="page-badge">
              <Sparkles size={14} color="#f5d77f" />
              <span>Common Questions</span>
            </div>
            <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.35rem)', fontWeight: 800, color: '#ffffff', margin: 0 }}>
              Frequently Asked Questions (FAQ)
            </h2>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
            {SPC_FAQS.map((faq, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div
                  key={idx}
                  className="glass-card"
                  style={{
                    padding: '1.2rem 1.4rem',
                    borderColor: isOpen ? 'rgba(245, 215, 127, 0.5)' : 'rgba(212, 175, 55, 0.2)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    style={{
                      width: '100%',
                      background: 'none',
                      border: 'none',
                      padding: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '1rem',
                      textAlign: 'left',
                      cursor: 'pointer',
                      color: '#ffffff',
                      fontSize: '1.02rem',
                      fontWeight: 700,
                    }}
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      size={18}
                      color="#f5d77f"
                      style={{
                        flexShrink: 0,
                        transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s ease',
                      }}
                    />
                  </button>
                  {isOpen && (
                    <p style={{ margin: '0.85rem 0 0 0', color: '#d4d4d8', fontSize: '0.94rem', lineHeight: 1.65 }}>
                      {faq.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. FINAL CALL-TO-ACTION BANNER */}
      <section style={{ position: 'relative', zIndex: 1, padding: '5rem var(--site-gutter) 6rem var(--site-gutter)', maxWidth: 'var(--site-max-width)', width: '100%', margin: '0 auto' }}>
        <div
          className="glass-card"
          style={{
            padding: '3.5rem 2rem',
            textAlign: 'center',
            border: '1.5px solid rgba(245, 215, 127, 0.5)',
            background: 'linear-gradient(135deg, rgba(212, 175, 55, 0.14) 0%, rgba(14, 17, 24, 0.96) 55%, rgba(184, 134, 11, 0.12) 100%)',
          }}
        >
          <h2 style={{ fontSize: 'clamp(1.85rem, 4.2vw, 2.7rem)', fontWeight: 800, color: '#ffffff', margin: '0 0 1rem 0' }}>
            {FINAL_CTA_DATA.headline}
          </h2>
          <p style={{ color: '#e4e4e7', fontSize: '1.02rem', lineHeight: 1.65, maxWidth: '760px', margin: '0 auto 2rem auto' }}>
            {FINAL_CTA_DATA.subtext}
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', justifyContent: 'center', marginBottom: '2rem' }}>
            <button
              type="button"
              onClick={() => openDemo('SPC Workspace — Full Platform Live Demo')}
              className="btn-primary"
            >
              <Zap size={18} />
              {FINAL_CTA_DATA.primaryCta}
            </button>
            <a
              href={getWhatsAppQuoteHref(
                'Hello SuPuja Creations, I want a custom quote and live demo for SPC Workspace.'
              )}
              target="_blank"
              rel="noreferrer"
              className="btn-secondary"
            >
              <MessageCircle size={18} color="#22c55e" />
              {FINAL_CTA_DATA.secondaryCta}
            </a>
          </div>

          <div style={{ fontSize: '0.84rem', color: '#f5d77f', fontWeight: 600 }}>
            {FINAL_CTA_DATA.footerLine}
          </div>
        </div>
      </section>

      {/* LIVE DEMO BOOKING MODAL */}
      <SpcDemoModal
        isOpen={demoModal.isOpen}
        onClose={() => setDemoModal((prev) => ({ ...prev, isOpen: false }))}
        initialPlanSummary={demoModal.planSummary}
        initialMessage={demoModal.message}
        initialSeats={demoModal.seats}
      />
    </div>
  );
}
