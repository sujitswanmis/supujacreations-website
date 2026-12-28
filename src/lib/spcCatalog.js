export const DEFAULT_CRM_ORIGIN = 'https://app.supujacreations.com';
export const WHATSAPP_NUMBER = '919988119276';
export const WHATSAPP_SETUP_FEE_PAISE = 199900; // ₹1,999 one-time per new account
export const SITE_URL = 'https://supujacreations.com';
export const CANONICAL_PAGE_URL = `${SITE_URL}/spc-workspace`;
export const CATALOG_REVALIDATE_SECONDS = 60;

export const DEFAULT_BASE_ACCESS = [
  'Home, Team & Basic Settings',
  'User Manage (authorised admins)',
  'Location Master (view and request, Master Admin edit)',
  'All stages for licensed modules',
];

export const DEFAULT_USAGE_DISCLAIMER =
  'Cloud Calling minutes, WhatsApp/Meta conversation charges, SMS/RCS, AI tokens, AI Voice minutes and extra storage are metered separately and excluded from fixed licence plans.';

export function sanitizeOrigin(raw) {
  if (!raw || typeof raw !== 'string') return DEFAULT_CRM_ORIGIN;
  const trimmed = raw.trim().replace(/\/+$/, '');
  try {
    const parsed = new URL(trimmed);
    if (
      parsed.protocol === 'https:' ||
      (parsed.protocol === 'http:' &&
        (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1'))
    ) {
      return parsed.origin;
    }
    return DEFAULT_CRM_ORIGIN;
  } catch {
    return DEFAULT_CRM_ORIGIN;
  }
}

export function getCrmOrigin() {
  return sanitizeOrigin(
    process.env.NEXT_PUBLIC_CRM_URL || process.env.CRM_ORIGIN || DEFAULT_CRM_ORIGIN
  );
}

// =========================================================================
// REFERENCE BILLING CYCLES (4 synced cycles — resilient fallback only)
// =========================================================================
export const BILLING_CYCLES_CATALOG = [
  { id: 'monthly', code: 'MONTHLY', label: 'Monthly', shortLabel: 'Monthly', months: 1, discountPct: 0 },
  { id: 'quarterly', code: 'QUARTERLY', label: 'Quarterly', shortLabel: 'Quarterly', months: 3, discountPct: 5 },
  { id: 'half_yearly', code: 'HALF_YEARLY', label: 'Half-Yearly', shortLabel: 'Half-Yearly', months: 6, discountPct: 10 },
  { id: 'yearly', code: 'YEARLY', label: 'Yearly', shortLabel: 'Yearly', months: 12, discountPct: 20 },
];

// =========================================================================
// ALL 28 PUBLISHED FEATURE ADD-ONS (fallback only — live API overrides all)
// =========================================================================
export const FEATURE_CATALOG = [
  // User Management & Security (3 paid add-ons; User Manage is included on ALL plans)
  { code: 'ROLES', key: 'ROLES', label: 'Roles & Permissions', shortLabel: 'Roles & Permissions', categoryId: 'user_security', monthlyPaise: 4900, unit: 'company', kind: 'control', tier: 3 },
  { code: 'HIERARCHY', key: 'HIERARCHY', label: 'Org Hierarchy', shortLabel: 'Org Hierarchy', categoryId: 'user_security', monthlyPaise: 4900, unit: 'company', kind: 'control', tier: 4 },
  { code: 'AUDIT', key: 'AUDIT', label: 'Audit & Sessions', shortLabel: 'Audit & Sessions', categoryId: 'user_security', monthlyPaise: 4900, unit: 'company', kind: 'control', tier: 6 },

  // Pipeline Views & Dashboards (4)
  { code: 'STAGES', key: 'STAGES', label: 'Stage views', shortLabel: 'Stage views', categoryId: 'views_dashboards', monthlyPaise: 4900, unit: 'user', kind: 'control', tier: 5 },
  { code: 'DASHBOARDS', key: 'DASHBOARDS', label: 'Module dashboards', shortLabel: 'Module dashboards', categoryId: 'views_dashboards', monthlyPaise: 4900, unit: 'user', kind: 'control', tier: 6 },
  { code: 'BASIC', key: 'BASIC', label: 'Basic Analytics', shortLabel: 'Basic Analytics', categoryId: 'views_dashboards', monthlyPaise: 4900, unit: 'user', kind: 'control', tier: 5 },
  { code: 'FULL', key: 'FULL', label: 'Full Analytics & Scorecard', shortLabel: 'Full Analytics & Scorecard', categoryId: 'views_dashboards', monthlyPaise: 9900, unit: 'user', kind: 'control', tier: 6 },

  // Productivity & Tasks (3)
  { code: 'SMART_CHECKLIST', key: 'SMART_CHECKLIST', label: 'Smart Checklist', shortLabel: 'Smart Checklist', categoryId: 'productivity_tasks', monthlyPaise: 9900, unit: 'user', kind: 'module', tier: 1 },
  { code: 'TASK_DELEGATION', key: 'TASK_DELEGATION', label: 'Task Delegation', shortLabel: 'Task Delegation', categoryId: 'productivity_tasks', monthlyPaise: 9900, unit: 'user', kind: 'module', tier: 2 },
  { code: 'TASK_PLANNER', key: 'TASK_PLANNER', label: 'Task Planner', shortLabel: 'Task Planner', categoryId: 'productivity_tasks', monthlyPaise: 9900, unit: 'user', kind: 'module', tier: 2 },

  // HR & Field Operations (5)
  { code: 'ATTENDANCE', key: 'ATTENDANCE', label: 'Normal Attendance', shortLabel: 'Normal Attendance', categoryId: 'hr_field', monthlyPaise: 9900, unit: 'user', kind: 'module', tier: 1 },
  { code: 'GEO', key: 'GEO', label: 'Geo Attendance', shortLabel: 'Geo Attendance', categoryId: 'hr_field', monthlyPaise: 4900, unit: 'user', kind: 'control', tier: 4 },
  { code: 'FIELD_FORCE', key: 'FIELD_FORCE', label: 'Field Force & live GPS', shortLabel: 'Field Force & live GPS', categoryId: 'hr_field', monthlyPaise: 14900, unit: 'user', kind: 'module', tier: 8 },
  { code: 'RECRUITER', key: 'RECRUITER', label: 'Recruiter / ATS', shortLabel: 'Recruiter / ATS', categoryId: 'hr_field', monthlyPaise: 14900, unit: 'user', kind: 'module', tier: 8 },
  { code: 'PAYROLL_SALARY', key: 'PAYROLL_SALARY', label: 'Payroll & Salary', shortLabel: 'Payroll & Salary', categoryId: 'hr_field', monthlyPaise: 14900, unit: 'user', kind: 'module', tier: 9 },

  // Sales & CRM (6)
  { code: 'LEADS_ONLY', key: 'LEADS_ONLY', label: 'Lead Management', shortLabel: 'Lead Management', categoryId: 'sales_crm', monthlyPaise: 19900, unit: 'user', kind: 'module', tier: 3 },
  { code: 'PARTY_MASTER', key: 'PARTY_MASTER', label: 'Party Master', shortLabel: 'Party Master', categoryId: 'sales_crm', monthlyPaise: 9900, unit: 'user', kind: 'module', tier: 4 },
  { code: 'DAILY_ORDER_FOLLOWUP', key: 'DAILY_ORDER_FOLLOWUP', label: 'Daily Order Follow-up', shortLabel: 'Daily Order Follow-up', categoryId: 'sales_crm', monthlyPaise: 14900, unit: 'user', kind: 'module', tier: 6 },
  { code: 'MONTHLY_PARTY_FEEDBACK', key: 'MONTHLY_PARTY_FEEDBACK', label: 'Monthly Party Feedback', shortLabel: 'Monthly Party Feedback', categoryId: 'sales_crm', monthlyPaise: 7900, unit: 'user', kind: 'module', tier: 6 },
  { code: 'COMPLAINT_MANAGEMENT', key: 'COMPLAINT_MANAGEMENT', label: 'Complaints', shortLabel: 'Complaints', categoryId: 'sales_crm', monthlyPaise: 9900, unit: 'user', kind: 'module', tier: 7 },
  { code: 'END_CUSTOMER_MASTER', key: 'END_CUSTOMER_MASTER', label: 'End Customers', shortLabel: 'End Customers', categoryId: 'sales_crm', monthlyPaise: 7900, unit: 'user', kind: 'module', tier: 7 },

  // Communication Center (3)
  { code: 'CALLING_STANDALONE', key: 'CALLING_STANDALONE', label: 'Cloud Calling', shortLabel: 'Cloud Calling', categoryId: 'communication_center', monthlyPaise: 24900, unit: 'user', kind: 'module', tier: 5 },
  { code: 'LEADS_WITH_CALLING', key: 'LEADS_WITH_CALLING', label: 'Leads + Calling', shortLabel: 'Leads + Calling', categoryId: 'communication_center', monthlyPaise: 39900, unit: 'user', kind: 'module', tier: 5 },
  { code: 'WHATSAPP_OFFICIAL', key: 'WHATSAPP_OFFICIAL', label: 'WhatsApp Official', shortLabel: 'WhatsApp Official', categoryId: 'communication_center', monthlyPaise: 9900, unit: 'user', kind: 'module', tier: 5, oneTimeSetupPaise: WHATSAPP_SETUP_FEE_PAISE },

  // Compliance & Finance (2)
  { code: 'COMPLIANCE_ASSETS', key: 'COMPLIANCE_ASSETS', label: 'Compliance & Assets', shortLabel: 'Compliance & Assets', categoryId: 'compliance_finance', monthlyPaise: 9900, unit: 'user', kind: 'module', tier: 9 },
  { code: 'FINANCE_GST', key: 'FINANCE_GST', label: 'Billing & GST', shortLabel: 'Billing & GST', categoryId: 'compliance_finance', monthlyPaise: 29900, unit: 'user', kind: 'module', tier: 10 },

  // AI Suite (2)
  { code: 'AI_SUITE', key: 'AI_SUITE', label: 'AI Chat & RAG', shortLabel: 'AI Chat & RAG', categoryId: 'ai_suite', monthlyPaise: 19900, unit: 'user', kind: 'module', tier: 10 },
  { code: 'AI_VOICE_CALL_CENTER', key: 'AI_VOICE_CALL_CENTER', label: 'AI Voice Call Center', shortLabel: 'AI Voice Call Center', categoryId: 'ai_suite', monthlyPaise: 39900, unit: 'user', kind: 'module', tier: 10 },
];

export const FEATURE_MAP = Object.fromEntries(FEATURE_CATALOG.map((f) => [f.key, f]));

// 10 Collapsible Matrix Categories (plus optional bucket only if CRM adds new unmapped keys)
export const MATRIX_CATEGORIES = [
  { id: 'plan_overview', title: 'Plan Overview' },
  { id: 'core_workspace', title: 'Core & Workspace' },
  { id: 'user_security', title: 'User Management & Security' },
  { id: 'views_dashboards', title: 'Pipeline Views & Dashboards' },
  { id: 'productivity_tasks', title: 'Productivity & Tasks' },
  { id: 'hr_field', title: 'HR & Field Operations' },
  { id: 'sales_crm', title: 'Sales & CRM' },
  { id: 'communication_center', title: 'Communication Center' },
  { id: 'compliance_finance', title: 'Compliance & Finance' },
  { id: 'ai_suite', title: 'AI Suite' },
  { id: 'additional_modules', title: 'Additional Modules' },
];

// Core base rows included on ALL plans (including Custom & Hybrid)
export const CORE_INCLUDED_ROWS = {
  core_workspace: [
    { key: 'CORE_HOME_TEAM_SETTINGS', label: 'Home, Team, Basic Settings', subtitle: 'Includes all stages for licensed modules' },
    { key: 'CORE_LOCATION_MASTER', label: 'Location Master (View+Req; Edit: Master)', subtitle: 'Pan-India hierarchy; edit restricted to Master Admin' },
  ],
  user_security: [
    { key: 'CORE_USER_MANAGE', label: 'User Manage', subtitle: 'Authorised admins' },
  ],
};

// =========================================================================
// ADDITIONAL BRANCH PACKS (RECURRING PER COMPANY, NEVER × USERS)
// =========================================================================
export const BRANCH_PACKS_CATALOG = [
  { id: 'branch_1', branches: 1, label: '1 Branch', monthlyPaise: 4900 },
  { id: 'branch_5', branches: 5, label: '5 Branches', monthlyPaise: 19900 },
  { id: 'branch_10', branches: 10, label: '10 Branches', monthlyPaise: 34900 },
  { id: 'branch_25', branches: 25, label: '25 Branches', monthlyPaise: 59900 },
  { id: 'branch_unlimited', branches: null, label: 'Unlimited', monthlyPaise: 99900 },
];

// =========================================================================
// 10 FIXED PLANS (resilient fallback only — live API overrides all fields)
// =========================================================================
const LITE_FEATURES = ['SMART_CHECKLIST', 'ATTENDANCE'];
const STARTER_FEATURES = [...LITE_FEATURES, 'TASK_DELEGATION', 'TASK_PLANNER'];
const PLUS_FEATURES = [...STARTER_FEATURES, 'LEADS_ONLY', 'ROLES'];
const PRO_FEATURES = [...PLUS_FEATURES, 'PARTY_MASTER', 'GEO', 'HIERARCHY'];
const PRO_PLUS_FEATURES = [
  ...PRO_FEATURES,
  'CALLING_STANDALONE',
  'LEADS_WITH_CALLING',
  'WHATSAPP_OFFICIAL',
  'STAGES',
  'BASIC',
];
const GROWTH_FEATURES = [
  ...PRO_PLUS_FEATURES,
  'DAILY_ORDER_FOLLOWUP',
  'MONTHLY_PARTY_FEEDBACK',
  'AUDIT',
  'DASHBOARDS',
  'FULL',
];
const GROWTH_PLUS_FEATURES = [
  ...GROWTH_FEATURES,
  'COMPLAINT_MANAGEMENT',
  'END_CUSTOMER_MASTER',
];
const ULTRA_FEATURES = [...GROWTH_PLUS_FEATURES, 'FIELD_FORCE', 'RECRUITER'];
const ULTRA_PLUS_FEATURES = [...ULTRA_FEATURES, 'PAYROLL_SALARY', 'COMPLIANCE_ASSETS'];
const INFINITE_FEATURES = [
  ...ULTRA_PLUS_FEATURES,
  'FINANCE_GST',
  'AI_SUITE',
  'AI_VOICE_CALL_CENTER',
];

export const FEATURED_PLAN_IDS = ['starter', 'pro_plus', 'growth_plus', 'ultra_plus', 'infinite'];

function buildFallbackAccessMap(featureKeys) {
  const included = new Set(featureKeys);
  return Object.fromEntries(
    FEATURE_CATALOG.map((f) => [f.key, included.has(f.key) ? 'included' : 'addon'])
  );
}

function buildFallbackPlanCycles(monthlyPaise, cycles = BILLING_CYCLES_CATALOG) {
  return cycles.map((c) => {
    const calc = computeCycleAmountsPaise(monthlyPaise, c.months, c.discountPct);
    return {
      name: c.label,
      months: c.months,
      discount: c.discountPct,
      discountPercent: c.discountPct,
      grossPerUserPaise: calc.baseFullCyclePaise,
      discountPerUserPaise: calc.savingsPaise,
      fullCyclePerUserPaise: calc.fullCyclePaise,
      effectiveMonthlyPaise: calc.effectiveMonthlyPaise,
    };
  });
}

export const FIXED_PLANS_CATALOG = [
  { id: 'lite', name: 'Lite', monthlyPaise: 9900, branchLimit: 1, attendanceMode: 'Normal', popular: false, badge: '', trial: true, featureKeys: LITE_FEATURES },
  { id: 'starter', name: 'Starter', monthlyPaise: 19900, branchLimit: 2, attendanceMode: 'Normal', popular: false, badge: '', trial: true, featureKeys: STARTER_FEATURES },
  { id: 'plus', name: 'Plus', monthlyPaise: 29900, branchLimit: 3, attendanceMode: 'Normal', popular: false, badge: '', trial: true, featureKeys: PLUS_FEATURES },
  { id: 'pro', name: 'Pro', monthlyPaise: 39900, branchLimit: 5, attendanceMode: 'Geo', popular: false, badge: '', trial: true, featureKeys: PRO_FEATURES },
  { id: 'pro_plus', name: 'Pro+', monthlyPaise: 49900, branchLimit: 10, attendanceMode: 'Geo', popular: false, badge: '', trial: false, featureKeys: PRO_PLUS_FEATURES },
  { id: 'growth', name: 'Growth', monthlyPaise: 59900, branchLimit: 15, attendanceMode: 'Geo', popular: false, badge: '', trial: false, featureKeys: GROWTH_FEATURES },
  { id: 'growth_plus', name: 'Growth+', monthlyPaise: 69900, branchLimit: 25, attendanceMode: 'Geo', popular: true, badge: '', trial: false, featureKeys: GROWTH_PLUS_FEATURES },
  { id: 'ultra', name: 'Ultra', monthlyPaise: 79900, branchLimit: 50, attendanceMode: 'Live', popular: false, badge: '', trial: false, featureKeys: ULTRA_FEATURES },
  { id: 'ultra_plus', name: 'Ultra+', monthlyPaise: 89900, branchLimit: 100, attendanceMode: 'Live', popular: false, badge: '', trial: false, featureKeys: ULTRA_PLUS_FEATURES },
  { id: 'infinite', name: 'Infinite', monthlyPaise: 119900, branchLimit: null, attendanceMode: 'Live', popular: false, badge: '', trial: false, featureKeys: INFINITE_FEATURES },
].map((plan) => ({
  ...plan,
  canonicalId: plan.id,
  featureStates: buildFallbackAccessMap(plan.featureKeys),
  cycles: buildFallbackPlanCycles(plan.monthlyPaise),
}));

// =========================================================================
// EXACT INTEGER PAISE MATH & FORMATTING HELPERS
// =========================================================================
export function computeCycleAmountsPaise(monthlyPaise, months, discountPct) {
  const safeMonthly = Math.max(0, Math.round(Number(monthlyPaise) || 0));
  const safeMonths = Math.max(1, Math.round(Number(months) || 1));
  const safeDiscount = Math.min(100, Math.max(0, Number(discountPct) || 0));
  const discountBps = Math.round(safeDiscount * 100);
  const grossPerUserPaise = safeMonthly * safeMonths;
  const effectiveMonthlyPaise = Math.round((safeMonthly * (10000 - discountBps)) / 10000);
  const fullCyclePaise = effectiveMonthlyPaise * safeMonths;
  const savingsPaise = Math.max(0, grossPerUserPaise - fullCyclePaise);

  return {
    baseMonthlyPaise: safeMonthly,
    effectiveMonthlyPaise,
    fullCyclePaise,
    baseFullCyclePaise: grossPerUserPaise,
    savingsPaise,
    discountPercent: safeDiscount,
    months: safeMonths,
    fromApi: false,
  };
}

/**
 * Prefers exact integer paise totals returned directly by the live CRM API inside `plan.cycles`.
 * Falls back to integer basis-point math only if a cycle entry is absent.
 */
export function getPlanCycleAmounts(plan, activeCycle) {
  const months = Math.max(1, Math.round(Number(activeCycle?.months) || 1));
  const discountPct = Number(activeCycle?.discountPct ?? activeCycle?.discountPercent ?? 0);
  const baseMonthlyPaise = Math.max(0, Math.round(Number(plan?.monthlyPaise) || 0));

  const apiCycle = Array.isArray(plan?.cycles)
    ? plan.cycles.find((c) => Number(c?.months) === months)
    : null;

  if (
    apiCycle &&
    Number.isFinite(Number(apiCycle.fullCyclePerUserPaise)) &&
    Number.isFinite(Number(apiCycle.effectiveMonthlyPaise))
  ) {
    const grossPerUserPaise = Number.isFinite(Number(apiCycle.grossPerUserPaise))
      ? Math.round(Number(apiCycle.grossPerUserPaise))
      : baseMonthlyPaise * months;
    const fullCyclePaise = Math.round(Number(apiCycle.fullCyclePerUserPaise));
    const effectiveMonthlyPaise = Math.round(Number(apiCycle.effectiveMonthlyPaise));
    const savingsPaise = Number.isFinite(Number(apiCycle.discountPerUserPaise))
      ? Math.round(Number(apiCycle.discountPerUserPaise))
      : Math.max(0, grossPerUserPaise - fullCyclePaise);
    const resolvedDiscount = Number.isFinite(Number(apiCycle.discountPercent))
      ? Number(apiCycle.discountPercent)
      : Number.isFinite(Number(apiCycle.discount))
        ? Number(apiCycle.discount)
        : discountPct;

    return {
      baseMonthlyPaise,
      effectiveMonthlyPaise,
      fullCyclePaise,
      baseFullCyclePaise: grossPerUserPaise,
      savingsPaise,
      discountPercent: resolvedDiscount,
      months,
      fromApi: true,
    };
  }

  return computeCycleAmountsPaise(baseMonthlyPaise, months, discountPct);
}

export function formatInrFromPaise(paise, { forceDecimals = false } = {}) {
  const intPaise = Math.round(Number(paise) || 0);
  const sign = intPaise < 0 ? '-' : '';
  const abs = Math.abs(intPaise);
  const rupees = Math.floor(abs / 100);
  const rem = abs % 100;
  const rupeeStr = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: 0,
  }).format(rupees);

  if (rem === 0 && !forceDecimals) {
    return `${sign}₹${rupeeStr}`;
  }
  return `${sign}₹${rupeeStr}.${String(rem).padStart(2, '0')}`;
}

export function formatBranchLimit(limit, { includeHqSuffix = false } = {}) {
  if (limit === null || limit === undefined) {
    return includeHqSuffix ? 'Unlimited branches (incl. HQ)' : 'Unlimited branches';
  }
  const n = Math.round(Number(limit));
  if (!Number.isFinite(n) || n <= 0) {
    return includeHqSuffix ? 'Unlimited branches (incl. HQ)' : 'Unlimited branches';
  }
  const base = n === 1 ? '1 branch' : `${n} branches`;
  return includeHqSuffix ? `${base} (incl. HQ)` : base;
}

export function formatAddonChip(feature) {
  if (!feature) return '';
  const rateStr = formatInrFromPaise(feature.monthlyPaise);
  return feature.unit === 'company' ? `${rateStr}/co` : `${rateStr}/u`;
}

/**
 * Computes exact lowest-cost recurring branch pack mix (per company, NEVER multiplied by users).
 * Uses dynamic programming across finite packs and compares against Unlimited pack.
 */
export function getLowestCostBranchPackMix(extraBranchesNeeded, branchPacks = BRANCH_PACKS_CATALOG) {
  const need = Math.max(0, Math.round(Number(extraBranchesNeeded) || 0));
  if (need === 0) {
    return {
      extraBranchesNeeded: 0,
      monthlyPaise: 0,
      coveredBranches: 0,
      isUnlimited: false,
      packs: [],
      summary: 'Included in plan',
    };
  }

  const unlimitedPack = branchPacks.find((p) => p.branches === null || p.branches === undefined);
  const finitePacks = branchPacks
    .filter((p) => Number.isFinite(Number(p.branches)) && Number(p.branches) > 0 && p.monthlyPaise >= 0)
    .map((p) => ({ ...p, branches: Math.round(Number(p.branches)) }))
    .sort((a, b) => a.branches - b.branches);

  if (finitePacks.length === 0) {
    if (unlimitedPack) {
      return {
        extraBranchesNeeded: need,
        monthlyPaise: unlimitedPack.monthlyPaise,
        coveredBranches: null,
        isUnlimited: true,
        packs: [{ pack: unlimitedPack, count: 1 }],
        summary: `1 × ${unlimitedPack.label}`,
      };
    }
    return {
      extraBranchesNeeded: need,
      monthlyPaise: 0,
      coveredBranches: 0,
      isUnlimited: false,
      packs: [],
      summary: 'Contact Sales',
    };
  }

  const maxPackSize = finitePacks[finitePacks.length - 1].branches;
  const dpCap = Math.min(need + maxPackSize, 600);
  const useUnlimitedDirect = unlimitedPack && need > 500;

  let bestFinite = null;
  if (!useUnlimitedDirect) {
    const INF = Number.MAX_SAFE_INTEGER;
    const dp = new Array(dpCap + 1).fill(INF);
    const choice = new Array(dpCap + 1).fill(null);
    dp[0] = 0;

    for (let cap = 1; cap <= dpCap; cap += 1) {
      for (const pack of finitePacks) {
        if (cap - pack.branches >= 0 && dp[cap - pack.branches] !== INF) {
          const candidateCost = dp[cap - pack.branches] + pack.monthlyPaise;
          if (candidateCost < dp[cap]) {
            dp[cap] = candidateCost;
            choice[cap] = pack;
          }
        }
      }
    }

    let bestCap = -1;
    let bestCost = INF;
    for (let cap = need; cap <= dpCap; cap += 1) {
      if (dp[cap] < bestCost || (dp[cap] === bestCost && cap > bestCap)) {
        bestCost = dp[cap];
        bestCap = cap;
      }
    }

    if (bestCap >= need && bestCost < INF) {
      const counts = new Map();
      let cursor = bestCap;
      while (cursor > 0 && choice[cursor]) {
        const picked = choice[cursor];
        counts.set(picked.id, {
          pack: picked,
          count: (counts.get(picked.id)?.count || 0) + 1,
        });
        cursor -= picked.branches;
      }
      const packsList = Array.from(counts.values()).sort(
        (a, b) => (b.pack.branches || 0) - (a.pack.branches || 0)
      );
      bestFinite = {
        extraBranchesNeeded: need,
        monthlyPaise: bestCost,
        coveredBranches: bestCap,
        isUnlimited: false,
        packs: packsList,
        summary: packsList.map((item) => `${item.count} × ${item.pack.label}`).join(' + '),
      };
    }
  }

  if (unlimitedPack && (!bestFinite || unlimitedPack.monthlyPaise <= bestFinite.monthlyPaise)) {
    return {
      extraBranchesNeeded: need,
      monthlyPaise: unlimitedPack.monthlyPaise,
      coveredBranches: null,
      isUnlimited: true,
      packs: [{ pack: unlimitedPack, count: 1 }],
      summary: `1 × ${unlimitedPack.label}`,
    };
  }

  return bestFinite;
}

/**
 * Deduplicates LEADS_ONLY + CALLING_STANDALONE whenever LEADS_WITH_CALLING combo is included.
 * Keeps per-user and per-company standalone add-on values strictly separate.
 */
export function computePlanStandaloneMonthlyPaise(planFeatureKeys, featureMap = FEATURE_MAP) {
  const keySet = new Set(Array.isArray(planFeatureKeys) ? planFeatureKeys : []);
  const hasCombo = keySet.has('LEADS_WITH_CALLING');
  const deduplicatedKeys = [];

  let userMonthlyPaise = 0;
  let companyMonthlyPaise = 0;

  for (const key of keySet) {
    if (hasCombo && (key === 'LEADS_ONLY' || key === 'CALLING_STANDALONE')) {
      deduplicatedKeys.push(key);
      continue;
    }
    const feature = featureMap[key];
    if (!feature) continue;
    if (feature.unit === 'company') {
      companyMonthlyPaise += feature.monthlyPaise;
    } else {
      userMonthlyPaise += feature.monthlyPaise;
    }
  }

  return {
    userMonthlyPaise,
    companyMonthlyPaise,
    hasComboDeduplication: hasCombo && deduplicatedKeys.length > 0,
    deduplicatedKeys,
  };
}

export function getNewlyIncludedFeatureKeys(plan, previousPlan = null) {
  const prevSet = new Set(previousPlan?.featureKeys || []);
  return (plan?.featureKeys || []).filter((key) => !prevSet.has(key));
}

export function getFirstTrialPlan(featuredPlans = [], allPlans = []) {
  return (
    featuredPlans.find((p) => p?.trial === true) ||
    allPlans.find((p) => p?.trial === true) ||
    null
  );
}

export function buildCrmLinks(crmOrigin, { planId, users = 1, branches = 1, months = 1 } = {}) {
  const base = sanitizeOrigin(crmOrigin);
  const safeUsers = Math.max(1, Math.round(Number(users) || 1));
  const safeBranches = Math.max(1, Math.round(Number(branches) || 1));
  const safeMonths = Math.max(1, Math.round(Number(months) || 1));

  const planQs = planId
    ? `plan=${encodeURIComponent(planId)}&users=${safeUsers}&branches=${safeBranches}&months=${safeMonths}`
    : `users=${safeUsers}&branches=${safeBranches}&months=${safeMonths}`;

  return {
    trialHero: `${base}/workspace-signup`,
    buyNow: `${base}/workspace-signup?intent=buy&${planQs}`,
    startTrial: `${base}/workspace-signup?intent=trial&${planQs}`,
    customizePlan: `${base}/build-your-plan?${planQs}`,
    buildCustom: `${base}/build-your-plan?mode=custom&months=${safeMonths}`,
    hybridDefault: `${base}/build-your-plan?plan=growth_plus&months=${safeMonths}`,
    enquiryApi: `${base}/api/public/saas-enquiry`,
    login: base,
  };
}

export function getCatalogFingerprint(catalog) {
  if (!catalog) return '';
  return JSON.stringify({
    source: catalog.source,
    revision: catalog.revision ?? 0,
    isPreview: Boolean(catalog.isPreview),
    effectiveAt: catalog.effectiveAt ?? null,
    currency: catalog.currency || 'INR',
    baseAccess: catalog.baseAccess || [],
    usageDisclaimer: catalog.usageDisclaimer || '',
    whatsappSetupFeePaise: catalog.whatsappSetupFeePaise ?? 0,
    cycles: catalog.cycles || [],
    branchPacks: catalog.branchPacks || [],
    features: catalog.features || [],
    plans: catalog.plans || [],
  });
}

// =========================================================================
// FAQs (rendered on page + FAQPage JSON-LD)
// =========================================================================
export const SPC_WORKSPACE_FAQS = [
  {
    q: 'What is the difference between Fixed, Custom, and Hybrid plans?',
    a: 'Fixed plans (Lite to Infinite) bundle curated modules with built-in savings and a set branch limit. Custom lets you pick only the exact à-la-carte modules you need from scratch. Hybrid starts from any Fixed plan (such as Growth+) and lets you add extra individual modules on top without jumping to the next full tier.',
  },
  {
    q: 'How do Normal, Geo, and Live attendance modes differ?',
    a: 'Normal Attendance supports standard web and mobile punch-in/punch-out with shifts and leave requests. Geo Attendance adds geofenced location verification around designated offices or sites. Live mode adds the Field Force Android app with live GPS tracking, verified site visits, and daily route playback.',
  },
  {
    q: 'Who can view, request, and edit Location Master records?',
    a: 'Location Master is included on all plans. Every authorised user can view locations and submit add requests for new states, districts, tehsils, blocks, villages, or PIN codes. Editing or approving Location Master records is restricted strictly to the Master Admin role to preserve clean territory data.',
  },
  {
    q: 'How do Branch Packs work, and are they multiplied by user count?',
    a: 'No — Additional Branch Packs are recurring per company and are NEVER multiplied by your user count. Your HQ always counts as 1 active branch. When you need more active branches than your plan includes, SPC Workspace automatically selects the lowest-cost pack mix across the published 1, 5, 10, 25, and Unlimited branch packs. Inactive branches always retain all historical data.',
  },
  {
    q: 'Which usage charges are billed separately from fixed licence fees?',
    a: 'Fixed licence fees cover software access only. Metered third-party usage — Cloud Calling telecom minutes, Meta WhatsApp conversation charges, SMS/RCS credits, AI tokens, AI Voice minutes, and additional storage — is billed separately based on actual consumption. One-time WhatsApp Official API setup (per new account, where applicable) is billed separately from cycle discounts. GST applies as per invoice tax configuration (CGST+SGST intra-state / IGST inter-state).',
  },
  {
    q: 'How does the 3-day free trial convert to a paid plan?',
    a: 'Start a 3-day free trial directly on eligible plans at the SPC Workspace signup portal without losing your setup. When you are ready to go live, choose your plan, user count, active branch count, and billing cycle and complete verified payment — your workspace data, users, and configurations remain intact.',
  },
  {
    q: 'What is the policy for upgrades, downgrades, adding seats, or reducing branches?',
    a: 'Upgrades, new add-ons, extra user seats, and additional branch packs activate immediately after verified payment with IST-based proration (your existing paid term is deducted, so there is zero double charge). Downgrades and seat or branch reductions are scheduled for your next renewal date; an active capacity guard ensures you stay within licensed limits, and your historical data is never deleted.',
  },
];

// =========================================================================
// SAFE STATIC FALLBACK & LIVE API NORMALIZER
// =========================================================================
export function buildFallbackCatalog(crmOrigin = DEFAULT_CRM_ORIGIN) {
  const plans = FIXED_PLANS_CATALOG.map((p) => ({
    ...p,
    featureKeys: [...p.featureKeys],
    featureStates: { ...p.featureStates },
    cycles: p.cycles.map((c) => ({ ...c })),
  }));
  const lowestPlanMonthlyPaise = Math.min(...plans.map((p) => p.monthlyPaise));
  const highestPlanMonthlyPaise = Math.max(...plans.map((p) => p.monthlyPaise));
  const featuredPlans = FEATURED_PLAN_IDS.map((id) => plans.find((p) => p.id === id)).filter(Boolean);

  return {
    source: 'fallback',
    revision: 0,
    isPreview: false,
    effectiveAt: null,
    currency: 'INR',
    crmOrigin: sanitizeOrigin(crmOrigin),
    baseAccess: [...DEFAULT_BASE_ACCESS],
    usageDisclaimer: DEFAULT_USAGE_DISCLAIMER,
    cycles: BILLING_CYCLES_CATALOG.map((c) => ({ ...c })),
    plans,
    featuredPlans,
    features: FEATURE_CATALOG.map((f) => ({ ...f })),
    branchPacks: BRANCH_PACKS_CATALOG.map((b) => ({ ...b })),
    whatsappSetupFeePaise: WHATSAPP_SETUP_FEE_PAISE,
    lowestPlanMonthlyPaise,
    highestPlanMonthlyPaise,
    fetchedAt: null,
  };
}

function isPublicRecord(item) {
  if (!item || typeof item !== 'object') return false;
  if (item.is_public === false || item.isPublic === false) return false;
  if (item.is_private === true || item.isPrivate === true) return false;
  if (item.is_active === false || item.isActive === false) return false;
  if (item.is_archived === true || item.isArchived === true) return false;
  if (item.published === false || item.is_published === false || item.isPublished === false) return false;
  const visibility = String(item.visibility || item.audience || '').trim().toUpperCase();
  if (visibility === 'PRIVATE' || visibility === 'INTERNAL' || visibility === 'DRAFT') return false;
  const status = String(item.status || '').trim().toUpperCase();
  if (status === 'DRAFT' || status === 'PRIVATE' || status === 'ARCHIVED' || status === 'INACTIVE') return false;
  return true;
}

function parsePaise(item, paiseKeys, rupeeKeys) {
  for (const key of paiseKeys) {
    const val = item?.[key];
    if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
      return Math.round(val);
    }
    if (typeof val === 'string' && val.trim() !== '' && Number.isFinite(Number(val)) && Number(val) >= 0) {
      return Math.round(Number(val));
    }
  }
  for (const key of rupeeKeys) {
    const val = item?.[key];
    if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
      return Math.round(val * 100);
    }
    if (typeof val === 'string' && val.trim() !== '' && Number.isFinite(Number(val)) && Number(val) >= 0) {
      return Math.round(Number(val) * 100);
    }
  }
  return null;
}

function normalizePlanId(raw) {
  return String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/\+/g, '_plus')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function normalizeAttendanceMode(raw, fallback = 'Normal') {
  const s = String(raw || '').trim().toLowerCase();
  if (!s) return fallback;
  if (s.includes('optional')) return 'Optional';
  if (s.includes('live') || s.includes('gps') || s.includes('field')) return 'Live';
  if (s.includes('geo')) return 'Geo';
  if (s.includes('normal') || s.includes('basic') || s.includes('standard')) return 'Normal';
  return fallback;
}

function normalizeCycleId(months, rawName = '') {
  const m = Number(months);
  if (m === 1) return { id: 'monthly', code: 'MONTHLY', label: 'Monthly', shortLabel: 'Monthly' };
  if (m === 3) return { id: 'quarterly', code: 'QUARTERLY', label: 'Quarterly', shortLabel: 'Quarterly' };
  if (m === 6) return { id: 'half_yearly', code: 'HALF_YEARLY', label: 'Half-Yearly', shortLabel: 'Half-Yearly' };
  if (m === 12) return { id: 'yearly', code: 'YEARLY', label: 'Yearly', shortLabel: 'Yearly' };
  const label = String(rawName || `${m} Months`).trim();
  const slug = normalizePlanId(label) || `months_${m}`;
  return { id: slug, code: slug.toUpperCase(), label, shortLabel: label };
}

function normalizeBranchPacks(root) {
  const rawObject =
    root.branchPacks && typeof root.branchPacks === 'object' && !Array.isArray(root.branchPacks)
      ? root.branchPacks
      : root.branch_packs && typeof root.branch_packs === 'object' && !Array.isArray(root.branch_packs)
        ? root.branch_packs
        : null;

  if (rawObject) {
    const entries = Object.entries(rawObject)
      .map(([rawKey, rawVal]) => {
        const key = String(rawKey).trim().toLowerCase();
        const numVal = Number(rawVal);
        if (!Number.isFinite(numVal) || numVal < 0) return null;
        const monthlyPaise = Math.round(numVal);

        if (key === 'unlimited') {
          return {
            id: 'branch_unlimited',
            branches: null,
            label: 'Unlimited',
            monthlyPaise,
          };
        }

        if (!/^\d+$/.test(key)) return null;
        const branches = Math.round(Number(key));
        if (!Number.isFinite(branches) || branches <= 0) return null;

        return {
          id: `branch_${branches}`,
          branches,
          label: branches === 1 ? '1 Branch' : `${branches} Branches`,
          monthlyPaise,
        };
      })
      .filter(Boolean);

    if (entries.length > 0) {
      entries.sort((a, b) => {
        if (a.branches === null) return 1;
        if (b.branches === null) return -1;
        return a.branches - b.branches;
      });
      return entries;
    }
  }

  const rawArray = Array.isArray(root.branch_packs)
    ? root.branch_packs
    : Array.isArray(root.branchPacks)
      ? root.branchPacks
      : [];

  if (rawArray.length > 0) {
    const normalizedPacks = rawArray
      .filter(isPublicRecord)
      .map((bp, idx) => {
        const rawBranches = bp.branches ?? bp.branch_count ?? bp.branchCount ?? bp.limit;
        const isUnlimited =
          rawBranches === null ||
          rawBranches === undefined ||
          bp.is_unlimited === true ||
          bp.isUnlimited === true ||
          String(rawBranches).toLowerCase() === 'unlimited';
        const branches = isUnlimited ? null : Math.round(Number(rawBranches));
        if (!isUnlimited && (!Number.isFinite(branches) || branches <= 0)) return null;
        const monthlyPaise = parsePaise(
          bp,
          ['monthly_paise', 'monthlyPaise', 'price_paise', 'pricePaise', 'rate_paise', 'ratePaise'],
          ['monthly_price', 'monthlyPrice', 'price', 'rate', 'monthly']
        );
        if (monthlyPaise === null) return null;
        return {
          id: String(bp.id || (branches === null ? 'branch_unlimited' : `branch_${branches}_${idx}`)),
          branches,
          label: isUnlimited ? 'Unlimited' : branches === 1 ? '1 Branch' : `${branches} Branches`,
          monthlyPaise,
        };
      })
      .filter(Boolean);

    if (normalizedPacks.length > 0) {
      normalizedPacks.sort((a, b) => {
        if (a.branches === null) return 1;
        if (b.branches === null) return -1;
        return a.branches - b.branches;
      });
      return normalizedPacks;
    }
  }

  return BRANCH_PACKS_CATALOG.map((b) => ({ ...b }));
}

function normalizePlanCycles(rawCycles, monthlyPaise, globalCycles) {
  const byMonths = new Map();

  if (Array.isArray(rawCycles)) {
    for (const rc of rawCycles) {
      if (!rc || typeof rc !== 'object') continue;
      const months = Math.round(Number(rc.months ?? rc.duration_months ?? rc.durationMonths));
      if (!Number.isFinite(months) || months <= 0) continue;

      const rawDiscount =
        rc.discountPercent ?? rc.discount_percent ?? rc.discountPct ?? rc.discount_pct ?? rc.discount ?? 0;
      const discountPercent =
        typeof rawDiscount === 'number' && Number.isFinite(rawDiscount) && rawDiscount >= 0 && rawDiscount <= 90
          ? rawDiscount
          : 0;

      const fallbackCalc = computeCycleAmountsPaise(monthlyPaise, months, discountPercent);

      const grossPerUserPaise = Number.isFinite(Number(rc.grossPerUserPaise))
        ? Math.round(Number(rc.grossPerUserPaise))
        : fallbackCalc.baseFullCyclePaise;
      const fullCyclePerUserPaise = Number.isFinite(Number(rc.fullCyclePerUserPaise))
        ? Math.round(Number(rc.fullCyclePerUserPaise))
        : fallbackCalc.fullCyclePaise;
      const effectiveMonthlyPaise = Number.isFinite(Number(rc.effectiveMonthlyPaise))
        ? Math.round(Number(rc.effectiveMonthlyPaise))
        : fallbackCalc.effectiveMonthlyPaise;
      const discountPerUserPaise = Number.isFinite(Number(rc.discountPerUserPaise))
        ? Math.round(Number(rc.discountPerUserPaise))
        : Math.max(0, grossPerUserPaise - fullCyclePerUserPaise);

      byMonths.set(months, {
        name: String(rc.name || normalizeCycleId(months).label),
        months,
        discount: discountPercent,
        discountPercent,
        grossPerUserPaise,
        discountPerUserPaise,
        fullCyclePerUserPaise,
        effectiveMonthlyPaise,
      });
    }
  }

  for (const gc of globalCycles) {
    if (!byMonths.has(gc.months)) {
      const calc = computeCycleAmountsPaise(monthlyPaise, gc.months, gc.discountPct);
      byMonths.set(gc.months, {
        name: gc.label,
        months: gc.months,
        discount: gc.discountPct,
        discountPercent: gc.discountPct,
        grossPerUserPaise: calc.baseFullCyclePaise,
        discountPerUserPaise: calc.savingsPaise,
        fullCyclePerUserPaise: calc.fullCyclePaise,
        effectiveMonthlyPaise: calc.effectiveMonthlyPaise,
      });
    }
  }

  return Array.from(byMonths.values()).sort((a, b) => a.months - b.months);
}

export function normalizeLiveCatalogPayload(payload, crmOrigin = DEFAULT_CRM_ORIGIN) {
  if (!payload || typeof payload !== 'object') return null;
  if (payload.success === false) return null;

  const root = payload?.data && typeof payload.data === 'object' ? payload.data : payload;
  if (!root || typeof root !== 'object') return null;

  const rawPlans = Array.isArray(root.plans)
    ? root.plans
    : Array.isArray(root.fixed_plans)
      ? root.fixed_plans
      : Array.isArray(root.fixedPlans)
        ? root.fixedPlans
        : null;

  if (!rawPlans || rawPlans.length === 0) return null;

  const refPlanById = Object.fromEntries(FIXED_PLANS_CATALOG.map((p) => [p.id, p]));
  const refFeatureByKey = Object.fromEntries(FEATURE_CATALOG.map((f) => [f.key, f]));

  // Normalize billing cycles safely (live billingCycles > cycles > discounts)
  const rawCycles = Array.isArray(root.billingCycles)
    ? root.billingCycles
    : Array.isArray(root.billing_cycles)
      ? root.billing_cycles
      : Array.isArray(root.cycles)
        ? root.cycles
        : [];

  let cycles = BILLING_CYCLES_CATALOG.map((c) => ({ ...c }));
  if (rawCycles.length > 0) {
    const normalized = rawCycles
      .map((rc) => {
        if (!rc || typeof rc !== 'object') return null;
        const months = Math.round(Number(rc.months ?? rc.duration_months ?? rc.durationMonths));
        if (!Number.isFinite(months) || months <= 0) return null;
        const rawDiscount =
          rc.discountPercent ?? rc.discount_percent ?? rc.discountPct ?? rc.discount_pct ?? rc.discount ?? 0;
        const discountPct =
          typeof rawDiscount === 'number' && Number.isFinite(rawDiscount) && rawDiscount >= 0 && rawDiscount <= 90
            ? rawDiscount
            : 0;
        const meta = normalizeCycleId(months, rc.name);
        return {
          ...meta,
          months,
          discountPct,
        };
      })
      .filter(Boolean)
      .sort((a, b) => a.months - b.months);

    if (normalized.length > 0) {
      cycles = normalized;
    }
  } else if (root.discounts && typeof root.discounts === 'object') {
    cycles = BILLING_CYCLES_CATALOG.map((refCycle) => {
      const d = root.discounts[refCycle.code] ?? root.discounts[refCycle.id];
      const discountPct =
        typeof d === 'number' && Number.isFinite(d) && d >= 0 && d <= 90 ? d : refCycle.discountPct;
      return { ...refCycle, discountPct };
    });
  }

  // Normalize WhatsApp setup fee (exact integer paise)
  const whatsappSetupFeePaise =
    parsePaise(
      root,
      ['whatsappSetupFeePaise', 'whatsapp_setup_fee_paise', 'setupFeePaise', 'setup_fee_paise'],
      ['whatsapp_setup_fee', 'whatsappSetupFee', 'setupFee']
    ) ?? WHATSAPP_SETUP_FEE_PAISE;

  // Normalize public features / add-ons directly from live API
  const rawFeatures = Array.isArray(root.features)
    ? root.features
    : Array.isArray(root.addons)
      ? root.addons
      : Array.isArray(root.modules)
        ? root.modules
        : [];

  let features = [];
  if (rawFeatures.length > 0) {
    const seen = new Set();
    for (const rf of rawFeatures) {
      if (!isPublicRecord(rf)) continue;
      const key = String(rf.key || rf.code || rf.process_code || rf.processCode || '')
        .trim()
        .toUpperCase();
      if (!key || seen.has(key)) continue;
      seen.add(key);

      const ref = refFeatureByKey[key] || null;
      const paise = parsePaise(
        rf,
        ['monthlyPaise', 'monthly_paise', 'ratePaise', 'rate_paise', 'pricePaise', 'price_paise', 'addonPaise', 'addon_paise'],
        ['rate', 'monthly_price', 'monthlyPrice', 'monthly_rate', 'monthlyRate', 'price', 'monthly']
      );
      if (paise === null && !ref) continue;

      const rawUnit = String(rf.unit || rf.billing_unit || rf.billingUnit || '').trim().toLowerCase();
      const unit =
        rawUnit.includes('company') || rawUnit === 'co'
          ? 'company'
          : rawUnit.includes('user') || rawUnit === 'u'
            ? 'user'
            : ref?.unit || 'user';

      const kind =
        rf.kind === 'control' || rf.kind === 'module' ? rf.kind : ref?.kind || 'module';
      const tier = Number.isFinite(Number(rf.tier)) ? Math.round(Number(rf.tier)) : ref?.tier || 99;
      const label = String(rf.label || rf.name || ref?.label || key).trim();

      features.push({
        code: String(rf.code || key).trim().toUpperCase(),
        key,
        label,
        shortLabel: label,
        categoryId: ref?.categoryId || (kind === 'control' ? 'views_dashboards' : 'additional_modules'),
        monthlyPaise: paise !== null ? paise : ref.monthlyPaise,
        unit,
        kind,
        tier,
        ...(key === 'WHATSAPP_OFFICIAL' ? { oneTimeSetupPaise: whatsappSetupFeePaise } : {}),
      });
    }

    // Preserve familiar ordering within categories using reference order first, then live tier
    const refOrder = new Map(FEATURE_CATALOG.map((f, i) => [f.key, i]));
    features.sort((a, b) => {
      const aIdx = refOrder.has(a.key) ? refOrder.get(a.key) : 1000 + a.tier;
      const bIdx = refOrder.has(b.key) ? refOrder.get(b.key) : 1000 + b.tier;
      return aIdx - bIdx;
    });
  }

  if (features.length === 0) {
    features = FEATURE_CATALOG.map((f) => ({
      ...f,
      ...(f.key === 'WHATSAPP_OFFICIAL' ? { oneTimeSetupPaise: whatsappSetupFeePaise } : {}),
    }));
  }

  const featureKeySet = new Set(features.map((f) => f.key));

  // Normalize branch packs (supports live object map AND array formats)
  const branchPacks = normalizeBranchPacks(root);

  // Normalize published fixed plans (strictly whitelist public fields)
  const plans = rawPlans
    .filter(isPublicRecord)
    .map((rp) => {
      const normalizedId = normalizePlanId(rp.slug || rp.code || rp.id || rp.name);
      const refPlan = refPlanById[normalizedId] || null;
      const monthlyPaise = parsePaise(
        rp,
        ['monthlyPaise', 'monthly_paise', 'ratePaise', 'rate_paise', 'pricePaise', 'price_paise', 'baseMonthlyPaise', 'base_monthly_paise'],
        ['rate', 'monthly_price', 'monthlyPrice', 'price_per_user', 'pricePerUser', 'price', 'monthly', 'monthly_rate']
      );
      if (monthlyPaise === null) return null;

      // Respect explicit `null` from live API (`branchLimit: null` / `branches: null` === Unlimited)
      let branchLimit;
      const hasExplicitLimit =
        Object.prototype.hasOwnProperty.call(rp, 'branchLimit') ||
        Object.prototype.hasOwnProperty.call(rp, 'branch_limit') ||
        Object.prototype.hasOwnProperty.call(rp, 'branches') ||
        Object.prototype.hasOwnProperty.call(rp, 'max_branches') ||
        Object.prototype.hasOwnProperty.call(rp, 'maxBranches');

      const rawBranchLimit =
        Object.prototype.hasOwnProperty.call(rp, 'branchLimit')
          ? rp.branchLimit
          : Object.prototype.hasOwnProperty.call(rp, 'branch_limit')
            ? rp.branch_limit
            : Object.prototype.hasOwnProperty.call(rp, 'branches')
              ? rp.branches
              : rp.max_branches ?? rp.maxBranches;

      if (
        rp.unlimited_branches === true ||
        rp.is_unlimited_branches === true ||
        String(rawBranchLimit || '').trim().toLowerCase() === 'unlimited' ||
        (hasExplicitLimit && rawBranchLimit === null)
      ) {
        branchLimit = null;
      } else if (
        rawBranchLimit !== undefined &&
        rawBranchLimit !== null &&
        Number.isFinite(Number(rawBranchLimit)) &&
        Number(rawBranchLimit) > 0
      ) {
        branchLimit = Math.round(Number(rawBranchLimit));
      } else {
        branchLimit = refPlan ? refPlan.branchLimit : 1;
      }

      // Authoritative feature access map & keys
      const featureStates = {};
      let featureKeys = [];

      if (rp.access && typeof rp.access === 'object' && !Array.isArray(rp.access)) {
        for (const [rawKey, rawState] of Object.entries(rp.access)) {
          const k = String(rawKey).trim().toUpperCase();
          if (!featureKeySet.has(k)) continue;
          const st = String(rawState || 'addon').trim().toLowerCase();
          if (st === 'included' || st === 'true') {
            featureStates[k] = 'included';
            featureKeys.push(k);
          } else if (st === 'limited' || st === 'partial') {
            featureStates[k] = 'limited';
            featureKeys.push(k);
          } else {
            featureStates[k] = 'addon';
          }
        }
      }

      const rawFeatureList =
        rp.featureKeys ?? rp.feature_keys ?? rp.features ?? rp.includedFeatures ?? rp.included_features;
      if (Array.isArray(rawFeatureList)) {
        for (const fItem of rawFeatureList) {
          if (typeof fItem === 'string') {
            const k = fItem.trim().toUpperCase();
            if (!featureKeySet.has(k)) continue;
            if (!featureStates[k] || featureStates[k] === 'addon') {
              featureStates[k] = 'included';
            }
            if (!featureKeys.includes(k)) featureKeys.push(k);
          } else if (fItem && typeof fItem === 'object') {
            const k = String(fItem.key || fItem.code || fItem.feature_key || '').trim().toUpperCase();
            if (!featureKeySet.has(k)) continue;
            const st = String(fItem.state || fItem.status || 'included').trim().toLowerCase();
            if (st === 'included' || st === 'true' || fItem.included === true) {
              featureStates[k] = 'included';
              if (!featureKeys.includes(k)) featureKeys.push(k);
            } else if (st === 'limited' || st === 'partial') {
              featureStates[k] = 'limited';
              if (!featureKeys.includes(k)) featureKeys.push(k);
            }
          }
        }
      }

      if (featureKeys.length === 0 && !rp.access && !Array.isArray(rawFeatureList) && refPlan) {
        featureKeys = refPlan.featureKeys.filter((k) => featureKeySet.has(k));
        for (const k of featureKeys) featureStates[k] = 'included';
      }

      const rawTrial = rp.trial ?? rp.trial_enabled ?? rp.trialEnabled ?? rp.allow_trial ?? rp.free_trial;
      const trial = typeof rawTrial === 'boolean' ? rawTrial : refPlan ? refPlan.trial : false;

      const rawPopular = rp.popular ?? rp.is_popular ?? rp.isPopular ?? rp.highlighted;
      const popular = typeof rawPopular === 'boolean' ? rawPopular : refPlan ? refPlan.popular : false;

      const badge = typeof rp.badge === 'string' ? rp.badge.trim() : '';

      const planCycles = normalizePlanCycles(rp.cycles, monthlyPaise, cycles);

      return {
        id: String(rp.id || normalizedId),
        canonicalId: normalizedId,
        name: String(rp.name || rp.display_name || refPlan?.name || normalizedId).trim(),
        monthlyPaise,
        branchLimit,
        attendanceMode: normalizeAttendanceMode(
          rp.attendanceMode ?? rp.attendance_mode,
          refPlan?.attendanceMode || 'Normal'
        ),
        popular,
        badge,
        trial,
        featureKeys,
        featureStates,
        cycles: planCycles,
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.monthlyPaise - b.monthlyPaise);

  if (plans.length === 0) return null;

  // Resolve 5 featured plans (prefer canonical IDs in exact tier order)
  let featuredPlans = FEATURED_PLAN_IDS.map((fId) =>
    plans.find((p) => p.canonicalId === fId || normalizePlanId(p.id) === fId)
  ).filter(Boolean);

  if (featuredPlans.length === 0) {
    featuredPlans = plans.slice(0, 5);
  }

  const baseAccess =
    Array.isArray(root.baseAccess) && root.baseAccess.length > 0
      ? root.baseAccess.map((s) => String(s || '').trim()).filter(Boolean)
      : [...DEFAULT_BASE_ACCESS];

  const usageDisclaimer =
    typeof root.usageDisclaimer === 'string' && root.usageDisclaimer.trim()
      ? root.usageDisclaimer.trim()
      : DEFAULT_USAGE_DISCLAIMER;

  const revision = Number.isFinite(Number(root.revision)) && Number(root.revision) >= 0
    ? Math.round(Number(root.revision))
    : 0;
  const isPreview = Boolean(root.isPreview);
  const effectiveAt = typeof root.effectiveAt === 'string' && root.effectiveAt.trim()
    ? root.effectiveAt.trim()
    : null;
  const currency = typeof root.currency === 'string' && root.currency.trim()
    ? root.currency.trim().toUpperCase()
    : 'INR';

  return {
    source: 'live',
    revision,
    isPreview,
    effectiveAt,
    currency,
    crmOrigin: sanitizeOrigin(crmOrigin),
    baseAccess,
    usageDisclaimer,
    cycles,
    plans,
    featuredPlans,
    features,
    branchPacks,
    whatsappSetupFeePaise,
    lowestPlanMonthlyPaise: Math.min(...plans.map((p) => p.monthlyPaise)),
    highestPlanMonthlyPaise: Math.max(...plans.map((p) => p.monthlyPaise)),
    fetchedAt: new Date().toISOString(),
  };
}

/**
 * Fetches published SaaS pricing from GET <CRM_ORIGIN>/api/public/saas-pricing (server-side ISR 60s).
 * Uses redirect:'manual' and strict content-type/JSON checks so auth redirects or outages
 * cleanly fall back to the resilient local catalog without crashing or rendering blank cards.
 */
export async function fetchPublishedSpcCatalog(overrideOrigin) {
  const crmOrigin = sanitizeOrigin(overrideOrigin || getCrmOrigin());
  const endpoint = `${crmOrigin}/api/public/saas-pricing`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch(endpoint, {
      method: 'GET',
      redirect: 'manual',
      headers: {
        Accept: 'application/json',
      },
      next: { revalidate: CATALOG_REVALIDATE_SECONDS },
      signal: controller.signal,
    });

    if (!res.ok) {
      return buildFallbackCatalog(crmOrigin);
    }

    const contentType = String(res.headers.get('content-type') || '').toLowerCase();
    if (!contentType.includes('application/json')) {
      return buildFallbackCatalog(crmOrigin);
    }

    const payload = await res.json();
    const normalized = normalizeLiveCatalogPayload(payload, crmOrigin);
    if (!normalized) {
      return buildFallbackCatalog(crmOrigin);
    }
    return normalized;
  } catch {
    return buildFallbackCatalog(crmOrigin);
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Optional client-side refresh so published CRM price/plan updates reflect immediately
 * even if the CDN edge serves a brief stale HTML response. Returns null on any error/timeout.
 */
export async function fetchPublishedSpcCatalogClient(crmOrigin) {
  const origin = sanitizeOrigin(crmOrigin || getCrmOrigin());
  const endpoint = `${origin}/api/public/saas-pricing`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);

  try {
    const res = await fetch(endpoint, {
      method: 'GET',
      mode: 'cors',
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
      },
      signal: controller.signal,
    });

    if (!res.ok) return null;
    const contentType = String(res.headers.get('content-type') || '').toLowerCase();
    if (!contentType.includes('application/json')) return null;

    const payload = await res.json();
    return normalizeLiveCatalogPayload(payload, origin);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
