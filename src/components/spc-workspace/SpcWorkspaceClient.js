'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Building2,
  ShieldCheck,
  Receipt,
  Laptop,
  Minus,
  Plus,
  ChevronDown,
  ArrowUpRight,
  ArrowRightLeft,
  CalendarClock,
  Activity,
  LayoutGrid,
  SlidersHorizontal,
  Sparkles,
  MessageSquare,
} from 'lucide-react';
import {
  SPC_WORKSPACE_FAQS,
  DEFAULT_BASE_ACCESS,
  DEFAULT_USAGE_DISCLAIMER,
  computeCycleAmountsPaise,
  getPlanCycleAmounts,
  formatInrFromPaise,
  formatBranchLimit,
  getLowestCostBranchPackMix,
  computePlanStandaloneMonthlyPaise,
  getNewlyIncludedFeatureKeys,
  getFirstTrialPlan,
  getCatalogFingerprint,
  fetchPublishedSpcCatalogClient,
  buildCrmLinks,
} from '../../lib/spcCatalog';
import SpcComparisonMatrix from './SpcComparisonMatrix';
import SpcContactSalesForm from './SpcContactSalesForm';
import styles from './SpcWorkspace.module.css';

function getModeBadgeClass(mode) {
  if (mode === 'Live') return `${styles.modePill} ${styles.modeLive}`;
  if (mode === 'Geo') return `${styles.modePill} ${styles.modeGeo}`;
  if (mode === 'Optional') return `${styles.modePill} ${styles.modeOptional}`;
  return `${styles.modePill} ${styles.modeNormal}`;
}

export default function SpcWorkspaceClient({ initialCatalog, catalog: propCatalog, crmOrigin }) {
  const [catalog, setCatalog] = useState(initialCatalog || propCatalog);

  useEffect(() => {
    const incoming = initialCatalog || propCatalog;
    if (incoming) {
      setCatalog((prev) =>
        getCatalogFingerprint(prev) === getCatalogFingerprint(incoming) ? prev : incoming
      );
    }
  }, [initialCatalog, propCatalog]);

  // Quiet background refresh on client mount so CRM updates appear immediately even behind CDN cache.
  // Only executes from CORS-allowed production origins (localhost/previews rely on SSR ISR 60s).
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
    effectiveAt = null,
    cycles,
    plans,
    featuredPlans,
    features,
    branchPacks,
    whatsappSetupFeePaise,
    lowestPlanMonthlyPaise,
    highestPlanMonthlyPaise,
    baseAccess = DEFAULT_BASE_ACCESS,
    usageDisclaimer = DEFAULT_USAGE_DISCLAIMER,
  } = catalog;

  const [billingCycleId, setBillingCycleId] = useState('yearly');
  const [users, setUsers] = useState(1);
  const [branches, setBranches] = useState(1);
  const [viewMode, setViewMode] = useState('featured'); // 'featured' | 'matrix'
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  useEffect(() => {
    if (cycles.length > 0 && !cycles.some((c) => c.id === billingCycleId)) {
      setBillingCycleId(cycles[cycles.length - 1].id);
    }
  }, [cycles, billingCycleId]);

  const safeUsers = Math.max(1, Math.min(100000, Math.round(Number(users) || 1)));
  const safeBranches = Math.max(1, Math.min(10000, Math.round(Number(branches) || 1)));

  const activeCycle = useMemo(
    () => cycles.find((c) => c.id === billingCycleId) || cycles[cycles.length - 1] || cycles[0],
    [cycles, billingCycleId]
  );

  const featureMap = useMemo(
    () => Object.fromEntries(features.map((f) => [f.key, f])),
    [features]
  );

  const firstTrialPlan = useMemo(
    () => getFirstTrialPlan(featuredPlans, plans),
    [featuredPlans, plans]
  );

  const globalLinks = useMemo(
    () =>
      buildCrmLinks(crmOrigin, {
        users: safeUsers,
        branches: safeBranches,
        months: activeCycle.months,
      }),
    [crmOrigin, safeUsers, safeBranches, activeCycle.months]
  );

  const firstTrialLinks = useMemo(
    () =>
      firstTrialPlan
        ? buildCrmLinks(crmOrigin, {
            planId: firstTrialPlan.id,
            users: safeUsers,
            branches: safeBranches,
            months: activeCycle.months,
          })
        : null,
    [crmOrigin, firstTrialPlan, safeUsers, safeBranches, activeCycle.months]
  );

  const lowPriceStr = formatInrFromPaise(lowestPlanMonthlyPaise);
  const highPriceStr = formatInrFromPaise(highestPlanMonthlyPaise);

  const effectiveDateLabel = useMemo(() => {
    if (!effectiveAt) return '';
    const d = new Date(effectiveAt);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  }, [effectiveAt]);

  const handleOpenMatrix = () => {
    setViewMode('matrix');
    if (typeof window !== 'undefined') {
      requestAnimationFrame(() => {
        const el = document.getElementById('pricing-plans');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  };

  const handleBackToFeatured = () => {
    setViewMode('featured');
    if (typeof window !== 'undefined') {
      requestAnimationFrame(() => {
        const el = document.getElementById('pricing-plans');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  };

  const syncStatusLabel =
    source === 'live'
      ? isPreview
        ? 'Live Catalog Synced (Preview)'
        : revision > 0
          ? `Live Catalog Synced · Rev #${revision}`
          : 'Live Catalog Synced'
      : 'Published Reference Rates';

  return (
    <div className={styles.pageRoot}>
      <div className={`${styles.ambientGlow} ${styles.glowOne}`} aria-hidden="true" />
      <div className={`${styles.ambientGlow} ${styles.glowTwo}`} aria-hidden="true" />
      <div className={`${styles.ambientGlow} ${styles.glowThree}`} aria-hidden="true" />

      {/* =================================================================
          1. HERO SECTION
          ================================================================= */}
      <section className={styles.heroBand}>
        <div className={styles.container}>
          <div className={styles.heroInner}>
            <div className={styles.priceRangeChip}>
              <span className={styles.liveDot} aria-hidden="true" />
              <span>
                Plans from {lowPriceStr} to {highPriceStr} / user / month (+ Custom &amp; Hybrid)
              </span>
            </div>

            <h1 className={styles.heroTitle}>
              SPC Workspace — One Business OS for CRM, Calling, Attendance, Field Force, Payroll, GST&nbsp;&amp;&nbsp;AI
            </h1>

            <p className={styles.heroSubtitle}>
              Run sales pipelines, cloud calling, geofenced and live GPS field teams, HR, payroll, GST billing, and AI workflows in one isolated multi-tenant workspace built for growing teams.
            </p>

            <div className={styles.heroCtas}>
              <a
                href={firstTrialLinks ? firstTrialLinks.startTrial : globalLinks.trialHero}
                target="_blank"
                rel="noreferrer"
                className={styles.ctaPrimaryGold}
              >
                {firstTrialPlan
                  ? `Start 3-Day Free Trial`
                  : 'Get Started'}
                <ArrowUpRight size={17} />
              </a>

              <a href="#pricing-plans" className={styles.ctaSecondaryDark}>
                View Pricing
              </a>

              <a href="#contact-sales" className={styles.ctaSecondaryDark}>
                Contact Sales
              </a>
            </div>

            <div className={styles.trustRow} aria-label="Platform highlights">
              <span className={styles.trustPill}>
                <ShieldCheck size={15} color="#10b981" aria-hidden="true" />
                Multi-tenant Isolation
              </span>
              <span className={styles.trustPill} aria-hidden="true">·</span>
              <span className={styles.trustPill}>
                <Receipt size={15} color="#f5d77f" aria-hidden="true" />
                GST-Compliant Billing
              </span>
              <span className={styles.trustPill} aria-hidden="true">·</span>
              <span className={styles.trustPill}>
                <Laptop size={15} color="#818cf8" aria-hidden="true" />
                Web / Android / iOS / Windows
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          2. BILLING CYCLE TOGGLE & OPTIONAL CALCULATOR
          ================================================================= */}
      <section id="pricing-plans" className={styles.pricingBand} aria-label="Plans and pricing">
        <div id="pricing" style={{ scrollMarginTop: '90px' }} aria-hidden="true" />
        <div className={styles.wideContainer}>
          <div className={styles.controlPanel}>
            <div className={styles.cycleGroup} role="group" aria-label="Select billing cycle">
              {cycles.map((cycle) => {
                const isActive = cycle.id === activeCycle.id;
                return (
                  <button
                    key={cycle.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setBillingCycleId(cycle.id)}
                    className={`${styles.cycleBtn} ${isActive ? styles.cycleBtnActive : ''}`}
                  >
                    <span className={styles.cycleLabel}>{cycle.label}</span>
                    <span className={styles.cycleSub}>
                      {cycle.months} mo · {cycle.discountPct}% off
                    </span>
                  </button>
                );
              })}
            </div>

            <div className={styles.calcInputs}>
              <div className={styles.calcField}>
                <label htmlFor="calc-users" className={styles.calcFieldLabel}>
                  Users
                </label>
                <div className={styles.stepper}>
                  <button
                    type="button"
                    aria-label="Decrease users"
                    onClick={() => setUsers((u) => Math.max(1, (Number(u) || 1) - 1))}
                    className={styles.stepBtn}
                  >
                    <Minus size={14} />
                  </button>
                  <input
                    id="calc-users"
                    type="number"
                    min="1"
                    max="100000"
                    value={users}
                    onChange={(e) => {
                      const v = e.target.value;
                      setUsers(v === '' ? '' : Math.max(1, Math.min(100000, Math.round(Number(v) || 1))));
                    }}
                    className={styles.stepInput}
                  />
                  <button
                    type="button"
                    aria-label="Increase users"
                    onClick={() => setUsers((u) => Math.min(100000, (Number(u) || 1) + 1))}
                    className={styles.stepBtn}
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>

              <div className={styles.calcField}>
                <label htmlFor="calc-branches" className={styles.calcFieldLabel}>
                  Active Branches (incl. HQ)
                </label>
                <div className={styles.stepper}>
                  <button
                    type="button"
                    aria-label="Decrease active branches"
                    onClick={() => setBranches((b) => Math.max(1, (Number(b) || 1) - 1))}
                    className={styles.stepBtn}
                  >
                    <Minus size={14} />
                  </button>
                  <input
                    id="calc-branches"
                    type="number"
                    min="1"
                    max="10000"
                    value={branches}
                    onChange={(e) => {
                      const v = e.target.value;
                      setBranches(v === '' ? '' : Math.max(1, Math.min(10000, Math.round(Number(v) || 1))));
                    }}
                    className={styles.stepInput}
                  />
                  <button
                    type="button"
                    aria-label="Increase active branches"
                    onClick={() => setBranches((b) => Math.min(10000, (Number(b) || 1) + 1))}
                    className={styles.stepBtn}
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.syncStrip}>
            <span
              className={`${styles.syncBadge} ${
                source === 'live' ? '' : styles.syncBadgeFallback
              }`}
              title={
                source === 'live'
                  ? `Synced from live CRM catalog${effectiveDateLabel ? ` (effective ${effectiveDateLabel})` : ''}`
                  : 'Temporarily showing resilient fallback catalog'
              }
            >
              <span
                className={styles.liveDot}
                style={{
                  background: source === 'live' ? '#10b981' : '#94a3b8',
                  boxShadow: source === 'live' ? '0 0 8px rgba(16,185,129,0.75)' : 'none',
                }}
                aria-hidden="true"
              />
              {syncStatusLabel}
            </span>

            <span>
              Calculating for{' '}
              <strong style={{ color: '#f8fafc' }}>
                {safeUsers} {safeUsers === 1 ? 'user' : 'users'}
              </strong>{' '}
              ·{' '}
              <strong style={{ color: '#f8fafc' }}>
                {safeBranches} {safeBranches === 1 ? 'active branch' : 'active branches'} (incl. HQ)
              </strong>{' '}
              ·{' '}
              <strong style={{ color: '#fde68a' }}>
                {activeCycle.label} ({activeCycle.months} mo · {activeCycle.discountPct}% off)
              </strong>{' '}
              — all totals shown before GST.
            </span>
          </div>

          {/* =================================================================
              3. DEFAULT VIEW — 5 COMPACT FEATURED PLAN CARDS
              OR
              5. FULL COLLAPSIBLE COMPARISON MATRIX
              ================================================================= */}
          {viewMode === 'featured' ? (
            <>
              <div className={styles.featuredGrid}>
                {featuredPlans.map((plan, idx) => {
                  const prevPlan = idx > 0 ? featuredPlans[idx - 1] : null;
                  const newFeatureKeys = getNewlyIncludedFeatureKeys(plan, prevPlan);
                  const cycleAmounts = getPlanCycleAmounts(plan, activeCycle);
                  const standalone = computePlanStandaloneMonthlyPaise(plan.featureKeys, featureMap);

                  const extraBranches =
                    plan.branchLimit === null ? 0 : Math.max(0, safeBranches - plan.branchLimit);
                  const branchMix = getLowestCostBranchPackMix(extraBranches, branchPacks);
                  const branchCycleAmounts = computeCycleAmountsPaise(
                    branchMix.monthlyPaise,
                    activeCycle.months,
                    activeCycle.discountPct
                  );

                  const seatsFullCyclePaise = cycleAmounts.fullCyclePaise * safeUsers;
                  const grandFullCyclePaise =
                    seatsFullCyclePaise + branchCycleAmounts.fullCyclePaise;
                  const showTeamBreakdown = safeUsers > 1 || extraBranches > 0;

                  const planLinks = buildCrmLinks(crmOrigin, {
                    planId: plan.id,
                    users: safeUsers,
                    branches: safeBranches,
                    months: activeCycle.months,
                  });

                  const isDiscounted = (cycleAmounts.discountPercent ?? activeCycle.discountPct) > 0;
                  const badgeLabel = (plan.badge || '').trim() || (plan.popular ? '★ POPULAR' : '');

                  return (
                    <article
                      key={plan.id}
                      className={`${styles.planCard} ${plan.popular ? styles.planCardPopular : ''}`}
                    >
                      {badgeLabel && (
                        <div className={styles.popularRibbon}>{badgeLabel}</div>
                      )}

                      <div className={styles.cardHeader}>
                        <h2 className={styles.cardPlanName}>{plan.name}</h2>
                        <span className={getModeBadgeClass(plan.attendanceMode)}>
                          {plan.attendanceMode}
                        </span>
                      </div>

                      <div className={styles.priceBox}>
                        <div className={styles.priceMainRow}>
                          <span className={styles.priceAmount}>
                            {formatInrFromPaise(cycleAmounts.effectiveMonthlyPaise)}
                          </span>
                          <span className={styles.priceUnit}>/ user / mo</span>
                          {isDiscounted && (
                            <span className={styles.priceStrike}>
                              {formatInrFromPaise(cycleAmounts.baseMonthlyPaise)}
                            </span>
                          )}
                        </div>

                        <div className={styles.fullCycleLine}>
                          {isDiscounted
                            ? `Full ${activeCycle.label} ${formatInrFromPaise(cycleAmounts.fullCyclePaise)}/user`
                            : `Billed monthly ${formatInrFromPaise(cycleAmounts.fullCyclePaise)}/user`}
                        </div>

                        {showTeamBreakdown && (
                          <div className={styles.teamTotalBox}>
                            <div className={styles.teamTotalRow}>
                              <span>
                                Seats ({safeUsers} × {activeCycle.months} mo)
                              </span>
                              <span>{formatInrFromPaise(seatsFullCyclePaise)}</span>
                            </div>
                            <div className={styles.teamTotalRow}>
                              <span>Branch packs</span>
                              <span>
                                {extraBranches === 0
                                  ? 'Included'
                                  : formatInrFromPaise(branchCycleAmounts.fullCyclePaise)}
                              </span>
                            </div>
                            {extraBranches > 0 && (
                              <div className={styles.packMixHint}>
                                +{extraBranches} extra {extraBranches === 1 ? 'branch' : 'branches'}:{' '}
                                {branchMix.summary} (per company)
                              </div>
                            )}
                            <div className={styles.teamTotalGrand}>
                              <span>Cycle total (ex-GST)</span>
                              <span>{formatInrFromPaise(grandFullCyclePaise)}</span>
                            </div>
                          </div>
                        )}
                      </div>

                      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.35rem', marginBottom: '0.62rem' }}>
                        <div className={styles.branchBadge} style={{ marginBottom: 0 }}>
                          <Building2 size={13} color="#f5d77f" aria-hidden="true" />
                          <span>{formatBranchLimit(plan.branchLimit, { includeHqSuffix: true })}</span>
                        </div>
                        {plan.trial === true && (
                          <span className={styles.trialPillCard}>3-Day Free Trial</span>
                        )}
                      </div>

                      <div
                        className={styles.standaloneLine}
                        title={
                          standalone.hasComboDeduplication
                            ? 'LEADS_ONLY and CALLING_STANDALONE excluded because Leads + Calling combo is included.'
                            : 'Sum of individual published add-on monthly rates.'
                        }
                      >
                        Standalone value:{' '}
                        <span className={styles.standaloneValue}>
                          {formatInrFromPaise(standalone.userMonthlyPaise)}/u/mo
                        </span>
                        {standalone.companyMonthlyPaise > 0 && (
                          <span> + {formatInrFromPaise(standalone.companyMonthlyPaise)}/co</span>
                        )}
                      </div>

                      <div className={styles.featureSectionLabel}>
                        {prevPlan
                          ? `Everything in ${prevPlan.name}, plus:`
                          : 'Includes core workspace access, plus:'}
                      </div>

                      <ul className={styles.featureList}>
                        {newFeatureKeys.map((key) => {
                          const feature = featureMap[key];
                          if (!feature) return null;
                          const state = plan.featureStates?.[key];
                          return (
                            <li key={key} className={styles.featureItem}>
                              <Check
                                size={14}
                                strokeWidth={2.75}
                                className={styles.featureCheck}
                                aria-hidden="true"
                              />
                              <span>
                                {feature.label}
                                {state === 'limited' && (
                                  <span className={styles.featureUnitTag}>(Limited)</span>
                                )}
                                {feature.unit === 'company' && (
                                  <span className={styles.featureUnitTag}>
                                    ({formatInrFromPaise(feature.monthlyPaise)}/co)
                                  </span>
                                )}
                              </span>
                            </li>
                          );
                        })}
                      </ul>

                      {!prevPlan && (
                        <div className={styles.cardCoreNote}>
                          Also includes {baseAccess.join(' · ')}.
                        </div>
                      )}

                      <div className={styles.cardCtas}>
                        <a
                          href={planLinks.buyNow}
                          target="_blank"
                          rel="noreferrer"
                          className={styles.cardBtnBuy}
                        >
                          Buy Now
                        </a>

                        {plan.trial === true ? (
                          <a
                            href={planLinks.startTrial}
                            target="_blank"
                            rel="noreferrer"
                            className={styles.cardBtnTrial}
                          >
                            Start Free Trial
                          </a>
                        ) : null}

                        <a
                          href={planLinks.customizePlan}
                          target="_blank"
                          rel="noreferrer"
                          className={styles.cardBtnCustomize}
                        >
                          Customize / Hybrid
                        </a>

                        {plan.trial !== true && firstTrialPlan && firstTrialLinks && (
                          <a
                            href={firstTrialLinks.startTrial}
                            target="_blank"
                            rel="noreferrer"
                            className={styles.trialAltLink}
                          >
                            Free Trial on {firstTrialPlan.name}
                          </a>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Included on ALL plans compact strip (live-synced baseAccess) */}
              <div className={styles.coreAllBanner}>
                <strong style={{ color: '#6ee7b7' }}>Included on all plans:</strong>
                {baseAccess.map((item) => (
                  <span key={item} className={styles.coreAllItem}>
                    <Check size={13} color="#10b981" aria-hidden="true" />
                    {item}
                  </span>
                ))}
              </div>
            </>
          ) : (
            <SpcComparisonMatrix
              crmOrigin={crmOrigin}
              cycles={cycles}
              plans={plans}
              features={features}
              activeCycleId={activeCycle.id}
              onSelectCycle={setBillingCycleId}
              users={safeUsers}
              branches={safeBranches}
              onBackToFeatured={handleBackToFeatured}
            />
          )}

          {/* =================================================================
              4. ACTION STRIP RIGHT BELOW THE 5 CARDS
              ================================================================= */}
          <div className={styles.actionStrip} style={{ marginTop: viewMode === 'featured' ? '1.15rem' : '0' }}>
            <p className={styles.actionStripText}>
              Looking for all {plans.length} plans, Custom modules or Hybrid add-ons?
            </p>
            <div className={styles.actionStripBtns}>
              <button
                type="button"
                aria-expanded={viewMode === 'matrix'}
                onClick={() => (viewMode === 'matrix' ? handleBackToFeatured() : handleOpenMatrix())}
                className={`${styles.actionBtn} ${styles.actionBtnPrimary}`}
              >
                <LayoutGrid size={15} />
                {viewMode === 'matrix'
                  ? '← Back to Featured 5 Cards'
                  : `View All ${plans.length} Plans (${lowPriceStr}–${highPriceStr})`}
              </button>

              <a
                href={globalLinks.buildCustom}
                target="_blank"
                rel="noreferrer"
                className={styles.actionBtn}
              >
                <SlidersHorizontal size={15} />
                Build Custom
              </a>

              <a
                href={globalLinks.hybridDefault}
                target="_blank"
                rel="noreferrer"
                className={styles.actionBtn}
              >
                <Sparkles size={15} />
                Hybrid
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          6. ADDITIONAL BRANCH PACKS SECTION
          ================================================================= */}
      <section className={styles.sectionBand} id="branch-packs">
        <div className={styles.container}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionEyebrow}>
              <Building2 size={13} />
              Company-Level Add-on
            </div>
            <h2 className={styles.sectionTitle}>
              Additional Branch Packs (Recurring per Company)
            </h2>
            <p className={styles.sectionSubtitle}>
              Branch packs are <strong style={{ color: '#fde68a' }}>NEVER multiplied by user count</strong>. HQ counts as 1 active branch, and inactive branches retain all historical data.
            </p>
          </div>

          <div className={styles.branchPacksGrid}>
            {branchPacks.map((pack) => {
              const packAmounts = computeCycleAmountsPaise(
                pack.monthlyPaise,
                activeCycle.months,
                activeCycle.discountPct
              );
              const isUnlimited = pack.branches === null;
              return (
                <div
                  key={pack.id}
                  className={`${styles.branchPackCard} ${
                    isUnlimited ? styles.branchPackCardFeatured : ''
                  }`}
                >
                  <div className={styles.branchPackLabel}>{pack.label}</div>
                  <div className={styles.branchPackPrice}>
                    {formatInrFromPaise(pack.monthlyPaise)}
                    <span style={{ fontSize: '0.82rem', color: '#94a3b8', fontWeight: 600 }}>/mo</span>
                  </div>
                  <div className={styles.branchPackSub}>
                    {activeCycle.discountPct > 0
                      ? `${activeCycle.label}: ${formatInrFromPaise(packAmounts.effectiveMonthlyPaise)}/mo (${formatInrFromPaise(packAmounts.fullCyclePaise)} total)`
                      : 'Recurring per company · ex-GST'}
                  </div>
                </div>
              );
            })}
          </div>

          <div className={styles.whatsappSetupBanner}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
              <MessageSquare size={20} color="#10b981" style={{ flexShrink: 0 }} aria-hidden="true" />
              <div>
                <strong style={{ color: '#ffffff' }}>One-time WhatsApp Setup Fee</strong>{' '}
                <span style={{ color: '#cbd5e1' }}>
                  (where applicable): per new account, separate from cycle discounts.
                </span>
              </div>
            </div>
            <div className={styles.whatsappSetupFee}>
              {formatInrFromPaise(whatsappSetupFeePaise)} one-time
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          7. UPGRADE, DOWNGRADE & USAGE TRANSPARENCY BLOCK
          ================================================================= */}
      <section className={styles.sectionBand} id="billing-policy">
        <div className={styles.container}>
          <div className={styles.sectionHeader}>
            <div className={styles.sectionEyebrow}>
              <ShieldCheck size={13} />
              Transparent Billing &amp; Lifecycle
            </div>
            <h2 className={styles.sectionTitle}>
              Upgrades, Downgrades &amp; Metered Usage Policy
            </h2>
          </div>

          <div className={styles.transparencyGrid}>
            <div className={styles.transparencyCard}>
              <div
                className={styles.transparencyIconWrap}
                style={{ background: 'rgba(16, 185, 129, 0.14)', border: '1px solid rgba(52, 211, 153, 0.35)' }}
              >
                <ArrowRightLeft size={19} color="#6ee7b7" aria-hidden="true" />
              </div>
              <h3 className={styles.transparencyTitle}>Instant Prorated Upgrades</h3>
              <p className={styles.transparencyBody}>
                Upgrades, add-ons, extra users, and branch packs activate immediately after verified payment with IST-based proration (existing paid term deducted, zero double charge).
              </p>
            </div>

            <div className={styles.transparencyCard}>
              <div
                className={styles.transparencyIconWrap}
                style={{ background: 'rgba(79, 70, 229, 0.18)', border: '1px solid rgba(129, 140, 248, 0.4)' }}
              >
                <CalendarClock size={19} color="#c7d2fe" aria-hidden="true" />
              </div>
              <h3 className={styles.transparencyTitle}>Safe Scheduled Downgrades</h3>
              <p className={styles.transparencyBody}>
                Downgrades and seat or branch reductions are scheduled for the next renewal date. An active capacity guard applies, and historical data is never deleted.
              </p>
            </div>

            <div className={styles.transparencyCard}>
              <div
                className={styles.transparencyIconWrap}
                style={{ background: 'rgba(245, 158, 11, 0.14)', border: '1px solid rgba(251, 191, 36, 0.38)' }}
              >
                <Activity size={19} color="#fde68a" aria-hidden="true" />
              </div>
              <h3 className={styles.transparencyTitle}>Separate Usage &amp; GST</h3>
              <p className={styles.transparencyBody}>
                {usageDisclaimer} GST applies as per invoice tax configuration (CGST+SGST intra-state / IGST inter-state).
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          8. INTERACTIVE FAQ + CONTACT SALES / DEMO FORM
          ================================================================= */}
      <section className={styles.sectionBand} id="faq">
        <div className={styles.container}>
          <div className={styles.faqContactGrid}>
            <div>
              <div className={styles.sectionEyebrow} style={{ marginBottom: '0.65rem' }}>
                <Sparkles size={13} />
                Frequently Asked Questions
              </div>
              <h2 className={styles.sectionTitle} style={{ textAlign: 'left', marginBottom: '1.25rem' }}>
                Answers Before You Launch
              </h2>

              <div className={styles.faqList}>
                {SPC_WORKSPACE_FAQS.map((item, idx) => {
                  const isOpen = openFaqIdx === idx;
                  return (
                    <div
                      key={item.q}
                      className={`${styles.faqItem} ${isOpen ? styles.faqItemOpen : ''}`}
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                        className={styles.faqButton}
                      >
                        <span>{item.q}</span>
                        <ChevronDown
                          size={17}
                          color="#f5d77f"
                          style={{
                            flexShrink: 0,
                            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                            transition: 'transform 0.18s ease',
                          }}
                        />
                      </button>
                      {isOpen && <p className={styles.faqAnswer}>{item.a}</p>}
                    </div>
                  );
                })}
              </div>
            </div>

            <SpcContactSalesForm
              crmOrigin={crmOrigin}
              plans={plans}
              activeCycleMonths={activeCycle.months}
              defaultUsers={safeUsers}
              defaultBranches={safeBranches}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
