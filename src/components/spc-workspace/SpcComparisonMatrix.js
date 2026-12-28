'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Search,
  ArrowLeft,
  ChevronsDown,
  ChevronsUp,
} from 'lucide-react';
import {
  MATRIX_CATEGORIES,
  CORE_INCLUDED_ROWS,
  getPlanCycleAmounts,
  formatInrFromPaise,
  formatBranchLimit,
  formatAddonChip,
  computePlanStandaloneMonthlyPaise,
  buildCrmLinks,
} from '../../lib/spcCatalog';
import styles from './SpcWorkspace.module.css';

function getModePillClass(mode) {
  if (mode === 'Live') return `${styles.matrixModePill} ${styles.matrixModeLive}`;
  if (mode === 'Geo') return `${styles.matrixModePill} ${styles.matrixModeGeo}`;
  if (mode === 'Optional') return `${styles.matrixModePill} ${styles.matrixModeOptional}`;
  return `${styles.matrixModePill} ${styles.matrixModeNormal}`;
}

export default function SpcComparisonMatrix({
  crmOrigin,
  cycles,
  plans,
  features,
  activeCycleId,
  onSelectCycle,
  users,
  branches,
  onBackToFeatured,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [differencesOnly, setDifferencesOnly] = useState(false);
  const [highlightPlanId, setHighlightPlanId] = useState(() => {
    const popular = plans.find((p) => p.popular);
    return popular ? popular.id : plans[0]?.id || '';
  });
  const [collapsedCategories, setCollapsedCategories] = useState(() => new Set());

  useEffect(() => {
    if (highlightPlanId && !plans.some((p) => p.id === highlightPlanId)) {
      const popular = plans.find((p) => p.popular);
      setHighlightPlanId(popular ? popular.id : plans[0]?.id || '');
    }
  }, [plans, highlightPlanId]);

  const activeCycle = useMemo(
    () => cycles.find((c) => c.id === activeCycleId) || cycles[0],
    [cycles, activeCycleId]
  );

  const featureMap = useMemo(
    () => Object.fromEntries(features.map((f) => [f.key, f])),
    [features]
  );

  const planMetrics = useMemo(() => {
    const map = {};
    for (const plan of plans) {
      const amounts = getPlanCycleAmounts(plan, activeCycle);
      const standalone = computePlanStandaloneMonthlyPaise(plan.featureKeys, featureMap);
      const featureSet = new Set(plan.featureKeys || []);
      map[plan.id] = { amounts, standalone, featureSet };
    }
    return map;
  }, [plans, activeCycle, featureMap]);

  const rawCategoriesWithRows = useMemo(() => {
    const isDiscounted = activeCycle.discountPct > 0;

    return MATRIX_CATEGORIES.map((category) => {
      if (category.id === 'plan_overview') {
        const overviewRows = [
          {
            id: 'overview_base_price',
            type: 'overview_base_price',
            label: 'Price / user / mo',
            subtitle: isDiscounted ? 'Base monthly rate' : 'Standard monthly rate',
            differs: new Set(plans.map((p) => p.monthlyPaise)).size > 1,
          },
        ];

        // Hide duplicate effective / full-cycle rows when Monthly (0% off) is active
        if (isDiscounted) {
          overviewRows.push({
            id: 'overview_effective_price',
            type: 'overview_effective_price',
            label: `${activeCycle.shortLabel} effective / user / mo`,
            subtitle: `${activeCycle.discountPct}% cycle discount applied`,
            differs: true,
          });
          overviewRows.push({
            id: 'overview_full_cycle',
            type: 'overview_full_cycle',
            label: `Full ${activeCycle.shortLabel} total / user`,
            subtitle: `${activeCycle.months} months billed before GST`,
            differs: true,
          });
        }

        overviewRows.push(
          {
            id: 'overview_branch_limit',
            type: 'overview_branch_limit',
            label: 'Branch Limit (incl. HQ)',
            subtitle: 'Add extra packs per company anytime',
            differs: new Set(plans.map((p) => String(p.branchLimit))).size > 1,
          },
          {
            id: 'overview_attendance_mode',
            type: 'overview_attendance_mode',
            label: 'Attendance Mode',
            subtitle: 'Normal / Geo / Live / Optional',
            differs: new Set(plans.map((p) => p.attendanceMode)).size > 1,
          },
          {
            id: 'overview_trial',
            type: 'overview_trial',
            label: 'Free Trial',
            subtitle: '3-day trial eligibility',
            differs: new Set(plans.map((p) => Boolean(p.trial))).size > 1,
          },
          {
            id: 'overview_standalone_value',
            type: 'overview_standalone_value',
            label: 'Standalone Value / user / mo',
            subtitle: 'Combo deduplicated; /co add-ons shown below',
            differs:
              new Set(
                plans.map((p) => {
                  const s = planMetrics[p.id].standalone;
                  return `${s.userMonthlyPaise}_${s.companyMonthlyPaise}`;
                })
              ).size > 1,
          }
        );

        return { ...category, rows: overviewRows };
      }

      const coreRows = (CORE_INCLUDED_ROWS[category.id] || []).map((row) => ({
        id: row.key,
        type: 'core_included',
        label: row.label,
        subtitle: row.subtitle,
        differs: false,
      }));

      const categoryFeatures = features
        .filter((f) => f.categoryId === category.id)
        .map((feature) => {
          const states = plans.map((plan) => {
            const explicit = plan.featureStates?.[feature.key];
            if (explicit) return explicit;
            return planMetrics[plan.id].featureSet.has(feature.key) ? 'included' : 'addon';
          });
          return {
            id: feature.key,
            type: 'feature',
            feature,
            label: feature.label,
            addonChip: formatAddonChip(feature),
            differs: new Set(states).size > 1,
          };
        });

      return {
        ...category,
        rows: [...coreRows, ...categoryFeatures],
      };
    }).filter((cat) => cat.rows.length > 0);
  }, [activeCycle, plans, features, planMetrics]);

  const totalCategoryCount = rawCategoriesWithRows.length;
  const totalRowCount = useMemo(
    () => rawCategoriesWithRows.reduce((sum, cat) => sum + cat.rows.length, 0),
    [rawCategoriesWithRows]
  );

  const visibleCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return rawCategoriesWithRows
      .map((cat) => {
        const filteredRows = cat.rows.filter((row) => {
          if (differencesOnly && !row.differs) return false;
          if (!q) return true;
          const haystack = `${cat.title} ${row.label} ${row.subtitle || ''} ${row.addonChip || ''} ${row.feature?.key || ''}`.toLowerCase();
          return haystack.includes(q);
        });
        return { ...cat, rows: filteredRows };
      })
      .filter((cat) => cat.rows.length > 0);
  }, [rawCategoriesWithRows, searchQuery, differencesOnly]);

  const visibleRowCount = useMemo(
    () => visibleCategories.reduce((sum, cat) => sum + cat.rows.length, 0),
    [visibleCategories]
  );

  const hasOptionalMode = useMemo(
    () => plans.some((p) => p.attendanceMode === 'Optional'),
    [plans]
  );

  const toggleCategory = (categoryId) => {
    setCollapsedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(categoryId)) next.delete(categoryId);
      else next.add(categoryId);
      return next;
    });
  };

  const expandAll = () => setCollapsedCategories(new Set());
  const collapseAll = () =>
    setCollapsedCategories(new Set(rawCategoriesWithRows.map((c) => c.id)));

  const linksGlobal = buildCrmLinks(crmOrigin, {
    users,
    branches,
    months: activeCycle.months,
  });

  const renderPlanCellContent = (row, plan) => {
    const { amounts, standalone, featureSet } = planMetrics[plan.id];

    switch (row.type) {
      case 'overview_base_price':
        return (
          <span className={styles.matrixPriceVal}>
            {formatInrFromPaise(amounts.baseMonthlyPaise)}
          </span>
        );
      case 'overview_effective_price':
        return (
          <div>
            <span className={styles.matrixPriceEffective}>
              {formatInrFromPaise(amounts.effectiveMonthlyPaise)}
            </span>
            <span className={styles.matrixPriceSub}>
              -{amounts.discountPercent ?? activeCycle.discountPct}%
            </span>
          </div>
        );
      case 'overview_full_cycle':
        return (
          <span className={styles.matrixPriceVal}>
            {formatInrFromPaise(amounts.fullCyclePaise)}
          </span>
        );
      case 'overview_branch_limit':
        return (
          <span style={{ fontWeight: 700, fontSize: '0.67rem' }}>
            {plan.branchLimit === null ? 'Unlimited' : formatBranchLimit(plan.branchLimit)}
          </span>
        );
      case 'overview_attendance_mode':
        return (
          <span className={getModePillClass(plan.attendanceMode)}>
            {plan.attendanceMode}
          </span>
        );
      case 'overview_trial':
        return plan.trial === true ? (
          <span className={`${styles.matrixModePill} ${styles.matrixModeNormal}`}>
            3-Day Trial
          </span>
        ) : (
          <span className={styles.badgeAddon}>Paid only</span>
        );
      case 'overview_standalone_value':
        return (
          <div>
            <span className={styles.matrixPriceVal}>
              {formatInrFromPaise(standalone.userMonthlyPaise)}
            </span>
            {standalone.companyMonthlyPaise > 0 && (
              <span className={styles.matrixPriceSub}>
                +{formatInrFromPaise(standalone.companyMonthlyPaise)}/co
              </span>
            )}
          </div>
        );
      case 'core_included':
        return (
          <span className={styles.badgeIncluded} title="Included in all plans" aria-label="Included">
            <Check size={12} strokeWidth={3} />
          </span>
        );
      case 'feature': {
        const key = row.feature.key;
        const explicitState = plan.featureStates?.[key];
        if (explicitState === 'limited' || explicitState === 'partial') {
          return (
            <span className={styles.badgeLimited} title="Limited access in this tier">
              Limited
            </span>
          );
        }
        if (explicitState === 'included' || (!explicitState && featureSet.has(key))) {
          return (
            <span className={styles.badgeIncluded} title="Included" aria-label="Included">
              <Check size={12} strokeWidth={3} />
            </span>
          );
        }
        return (
          <span className={styles.badgeAddon} title={`Available as add-on (${row.addonChip})`}>
            Add-on
          </span>
        );
      }
      default:
        return '—';
    }
  };

  const renderVariableColCell = (row, mode) => {
    if (row.type === 'overview_base_price') {
      return <span style={{ fontSize: '0.66rem', fontWeight: 700, color: '#475569' }}>Variable</span>;
    }
    if (row.type === 'overview_effective_price' || row.type === 'overview_full_cycle') {
      return <span style={{ fontSize: '0.64rem', color: '#64748b' }}>By selection</span>;
    }
    if (row.type === 'overview_branch_limit') {
      return <span style={{ fontSize: '0.64rem', color: '#475569', fontWeight: 600 }}>Pack mix</span>;
    }
    if (row.type === 'overview_attendance_mode') {
      return <span style={{ fontSize: '0.64rem', color: '#475569', fontWeight: 600 }}>By pick</span>;
    }
    if (row.type === 'overview_trial') {
      return <span style={{ fontSize: '0.64rem', color: '#64748b' }}>By plan</span>;
    }
    if (row.type === 'overview_standalone_value') {
      return <span style={{ fontSize: '0.64rem', color: '#64748b' }}>À-la-carte</span>;
    }
    if (row.type === 'core_included') {
      return (
        <span className={styles.badgeIncluded} title="Included in all plans" aria-label="Included">
          <Check size={12} strokeWidth={3} />
        </span>
      );
    }
    if (mode === 'custom') {
      return <span className={styles.badgePick}>Pick</span>;
    }
    return <span className={styles.badgePlanAdd}>Plan+Add</span>;
  };

  return (
    <div id="comparison-matrix" className={styles.matrixShell}>
      {/* Compact Toolbar */}
      <div className={styles.matrixToolbar}>
        <div className={styles.toolbarGroup}>
          <button
            type="button"
            onClick={onBackToFeatured}
            className={`${styles.toolbarBtn} ${styles.toolbarBackBtn}`}
          >
            <ArrowLeft size={13} />
            Featured 5 Cards
          </button>

          <div className={styles.matrixCyclePills} role="group" aria-label="Matrix billing cycle">
            {cycles.map((cycle) => {
              const isActive = cycle.id === activeCycleId;
              return (
                <button
                  key={cycle.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onSelectCycle(cycle.id)}
                  className={`${styles.matrixCyclePill} ${isActive ? styles.matrixCyclePillActive : ''}`}
                >
                  {cycle.shortLabel}
                  {cycle.discountPct > 0 ? ` -${cycle.discountPct}%` : ''}
                </button>
              );
            })}
          </div>
        </div>

        <div className={styles.toolbarGroup}>
          <div className={styles.searchWrap}>
            <Search size={13} className={styles.searchIcon} aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter modules..."
              aria-label="Filter comparison matrix modules"
              className={styles.searchInput}
            />
          </div>

          <label className={styles.diffToggleLabel}>
            <input
              type="checkbox"
              checked={differencesOnly}
              onChange={(e) => setDifferencesOnly(e.target.checked)}
            />
            <span>Differences Only</span>
          </label>

          <label className={styles.highlightSelectWrap}>
            <span>Highlight:</span>
            <select
              value={highlightPlanId}
              onChange={(e) => setHighlightPlanId(e.target.value)}
              aria-label="Highlight a plan column"
              className={styles.highlightSelect}
            >
              <option value="">None</option>
              {plans.map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {plan.name}{plan.popular ? ' (Popular)' : ''}
                </option>
              ))}
            </select>
          </label>

          <button type="button" onClick={expandAll} className={styles.toolbarBtn}>
            <ChevronsDown size={13} />
            Expand All
          </button>
          <button type="button" onClick={collapseAll} className={styles.toolbarBtn}>
            <ChevronsUp size={13} />
            Collapse All
          </button>

          <span className={styles.toolbarCount} aria-live="polite">
            {visibleCategories.length}/{totalCategoryCount} categories · {visibleRowCount}/{totalRowCount} rows
          </span>
        </div>
      </div>

      <div className={styles.scrollHint}>
        Scroll horizontally to compare all {plans.length + 2} columns (left module column stays pinned).
      </div>

      {/* Responsive Scroll Wrapper with Sticky Left Column */}
      <div className={styles.matrixScroll}>
        <table className={styles.matrixTable}>
          <thead>
            <tr>
              <th scope="col" className={styles.stickyCol}>
                Category / Module (A-la-carte)
              </th>

              {plans.map((plan) => {
                const isHighlighted = highlightPlanId === plan.id;
                const amounts = planMetrics[plan.id].amounts;
                const badgeLabel = (plan.badge || '').trim() || (plan.popular ? '★ POPULAR' : '');
                return (
                  <th
                    key={plan.id}
                    scope="col"
                    className={isHighlighted ? styles.highlightedCol : undefined}
                  >
                    <div className={styles.planColHeaderInner}>
                      {badgeLabel && (
                        <span className={styles.matrixPopularBadge}>{badgeLabel}</span>
                      )}
                      <span className={styles.planHeaderName}>{plan.name}</span>
                      <span className={styles.planHeaderSub}>
                        {formatInrFromPaise(amounts.effectiveMonthlyPaise)}/u
                      </span>
                    </div>
                  </th>
                );
              })}

              <th scope="col" className={styles.variableColHeader}>
                <div className={styles.planColHeaderInner}>
                  <span className={styles.planHeaderName}>Custom</span>
                  <span className={styles.planHeaderSub}>(Variable)</span>
                </div>
              </th>
              <th scope="col" className={styles.variableColHeader}>
                <div className={styles.planColHeaderInner}>
                  <span className={styles.planHeaderName}>Hybrid</span>
                  <span className={styles.planHeaderSub}>(Plan+Add)</span>
                </div>
              </th>
            </tr>
          </thead>

          <tbody>
            {visibleCategories.length === 0 ? (
              <tr>
                <td colSpan={plans.length + 3} className={styles.emptyFilterState}>
                  No modules matched &ldquo;{searchQuery}&rdquo;. Clear the search or turn off Differences Only to view all rows.
                </td>
              </tr>
            ) : (
              visibleCategories.map((category) => {
                const isCollapsed = collapsedCategories.has(category.id);
                return (
                  <React.Fragment key={category.id}>
                    <tr className={styles.categoryRow}>
                      <td colSpan={plans.length + 3}>
                        <button
                          type="button"
                          onClick={() => toggleCategory(category.id)}
                          aria-expanded={!isCollapsed}
                          className={styles.categoryToggleBtn}
                        >
                          <span className={styles.categoryToggleInner}>
                            {isCollapsed ? (
                              <ChevronRight size={14} color="#475569" />
                            ) : (
                              <ChevronDown size={14} color="#4f46e5" />
                            )}
                            <span>{category.title}</span>
                            <span className={styles.categoryRowCount}>{category.rows.length}</span>
                          </span>
                        </button>
                      </td>
                    </tr>

                    {!isCollapsed &&
                      category.rows.map((row) => (
                        <tr key={row.id}>
                          <td className={styles.stickyCol}>
                            <div className={styles.featureRowName}>
                              <span>{row.label}</span>
                              {row.addonChip && (
                                <span className={styles.addonChip}>{row.addonChip}</span>
                              )}
                            </div>
                            {row.subtitle && (
                              <div className={styles.featureRowSub}>{row.subtitle}</div>
                            )}
                          </td>

                          {plans.map((plan) => {
                            const isHighlighted = highlightPlanId === plan.id;
                            return (
                              <td
                                key={plan.id}
                                className={isHighlighted ? styles.highlightedCol : undefined}
                              >
                                {renderPlanCellContent(row, plan)}
                              </td>
                            );
                          })}

                          <td>{renderVariableColCell(row, 'custom')}</td>
                          <td>{renderVariableColCell(row, 'hybrid')}</td>
                        </tr>
                      ))}
                  </React.Fragment>
                );
              })
            )}
          </tbody>

          <tfoot>
            <tr>
              <td className={styles.stickyCol} style={{ fontWeight: 800, fontSize: '0.73rem', color: '#0f172a' }}>
                Select Your Plan
                <div className={styles.featureRowSub}>
                  {users} {users === 1 ? 'user' : 'users'} · {branches} {branches === 1 ? 'branch' : 'branches'} · {activeCycle.months} mo
                </div>
              </td>

              {plans.map((plan) => {
                const isHighlighted = highlightPlanId === plan.id;
                const planLinks = buildCrmLinks(crmOrigin, {
                  planId: plan.id,
                  users,
                  branches,
                  months: activeCycle.months,
                });
                return (
                  <td
                    key={plan.id}
                    className={isHighlighted ? styles.highlightedCol : undefined}
                  >
                    <a
                      href={planLinks.buyNow}
                      target="_blank"
                      rel="noreferrer"
                      className={`${styles.matrixCtaBtn} ${isHighlighted ? styles.matrixCtaBtnHighlight : ''}`}
                      title={`Choose ${plan.name}`}
                    >
                      Choose {plan.name}
                    </a>
                  </td>
                );
              })}

              <td>
                <a
                  href={linksGlobal.buildCustom}
                  target="_blank"
                  rel="noreferrer"
                  className={`${styles.matrixCtaBtn} ${styles.matrixCtaBtnCustom}`}
                >
                  Build Custom
                </a>
              </td>
              <td>
                <a
                  href={linksGlobal.hybridDefault}
                  target="_blank"
                  rel="noreferrer"
                  className={`${styles.matrixCtaBtn} ${styles.matrixCtaBtnHybrid}`}
                >
                  Hybrid
                </a>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Badge Guide Legend */}
      <div className={styles.badgeGuide} aria-label="Badge guide legend">
        <span className={styles.badgeGuideTitle}>Badge Guide:</span>
        <span className={styles.badgeGuideItem}>
          <span className={styles.badgeIncluded} aria-hidden="true">
            <Check size={11} strokeWidth={3} />
          </span>
          Included
        </span>
        <span className={styles.badgeGuideItem}>
          <span className={styles.badgeLimited}>Limited</span>
          Tier-scoped access
        </span>
        <span className={styles.badgeGuideItem}>
          <span className={styles.badgePick}>Pick</span>
          Selectable in Custom
        </span>
        <span className={styles.badgeGuideItem}>
          <span className={styles.badgeAddon}>Add-on</span>
          Optional paid add-on
        </span>
        <span className={styles.badgeGuideItem}>
          <span className={styles.badgePlanAdd}>Plan+Add</span>
          Included or add-on in Hybrid
        </span>
        <span className={styles.badgeGuideItem}>
          <span className={`${styles.matrixModePill} ${styles.matrixModeNormal}`}>Normal</span>
          <span className={`${styles.matrixModePill} ${styles.matrixModeGeo}`}>Geo</span>
          <span className={`${styles.matrixModePill} ${styles.matrixModeLive}`}>Live</span>
          {hasOptionalMode && (
            <span className={`${styles.matrixModePill} ${styles.matrixModeOptional}`}>Optional</span>
          )}
          Attendance modes
        </span>
      </div>
    </div>
  );
}
