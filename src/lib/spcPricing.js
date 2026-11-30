import { supabase } from './supabase';
import {
  BILLING_CYCLES,
  READY_BUNDLES,
  MODULAR_CATEGORIES,
  getDiscountedPrice,
} from '../data/spcWorkspaceData';

const DEFAULT_TENANT_ID = '00000000-0000-0000-0000-000000000001';
const CONFIG_ENTITLEMENT_KEY = 'SAAS_PRICING_CONFIG';

function resolveCategoryId(rawCategory) {
  const cat = String(rawCategory || '').trim().toUpperCase();
  if (['SALES', 'TELEPHONY', 'COMBO', 'AI'].includes(cat)) {
    return 'sales-calling-ai';
  }
  if (cat === 'HR') {
    return 'field-hr';
  }
  if (cat === 'COMMUNICATION') {
    return 'productivity-comm';
  }
  return 'channel-ops';
}

function buildStaticFallback() {
  const allModules = MODULAR_CATEGORIES.flatMap((cat) => cat.modules);
  const lowestMonthlyRate = Math.min(...allModules.map((m) => m.monthly));
  const lowestYearlyRate = Math.min(...allModules.map((m) => m.yearly));
  const highestBundleRate = Math.max(...READY_BUNDLES.map((b) => b.monthly));

  return {
    billingCycles: BILLING_CYCLES,
    readyBundles: READY_BUNDLES,
    modularCategories: MODULAR_CATEGORIES,
    lowestMonthlyRate,
    lowestYearlyRate,
    highestBundleRate,
    totalModuleCount: allModules.length,
    comboSavings: 49,
    isLiveSynced: false,
    updatedAt: null,
  };
}

export async function getLiveSpcPricing() {
  try {
    if (!supabase) {
      return buildStaticFallback();
    }

    const { data, error } = await supabase
      .from('tenant_entitlements')
      .select('config_json')
      .eq('tenant_id', DEFAULT_TENANT_ID)
      .eq('module_key', CONFIG_ENTITLEMENT_KEY)
      .maybeSingle();

    if (error) {
      console.warn('⚠️ getLiveSpcPricing Supabase query failed, using fallback:', error.message);
      return buildStaticFallback();
    }

    const config = data?.config_json || null;
    if (!config) {
      return buildStaticFallback();
    }

    const rates = config.rates && typeof config.rates === 'object' ? config.rates : {};
    const discounts = config.discounts && typeof config.discounts === 'object' ? config.discounts : {};
    const customModules = Array.isArray(config.custom_modules) ? config.custom_modules : [];

    // 1. Live Billing Cycles & Discounts
    const billingCycles = BILLING_CYCLES.map((cycle) => {
      const rawDiscount = discounts[cycle.cycleCode];
      const discountPct =
        typeof rawDiscount === 'number' && Number.isFinite(rawDiscount) && rawDiscount >= 0 && rawDiscount <= 100
          ? rawDiscount
          : cycle.discountPct;

      return {
        ...cycle,
        discountPct,
        badge: discountPct > 0 ? `Save ${discountPct}%` : 'Standard Rate',
      };
    });

    const yearlyCycle = billingCycles.find((c) => c.cycleCode === 'YEARLY');
    const yearlyDiscountPct = yearlyCycle ? yearlyCycle.discountPct : 20;

    // 2. Live Modular Categories (apply rates overrides)
    const modularCategories = MODULAR_CATEGORIES.map((category) => ({
      ...category,
      modules: category.modules.map((mod) => {
        const liveRate = rates[mod.processCode];
        const monthly =
          typeof liveRate === 'number' && Number.isFinite(liveRate) && liveRate >= 0
            ? liveRate
            : mod.monthly;

        return {
          ...mod,
          monthly,
          yearly: getDiscountedPrice(monthly, yearlyDiscountPct),
        };
      }),
    }));

    // 3. Apply or append Super Admin custom modules
    for (const cMod of customModules) {
      if (!cMod || !cMod.process_code || cMod.is_active === false) {
        continue;
      }

      const code = String(cMod.process_code).trim().toUpperCase();
      const liveRate = rates[code];
      const fallbackRate = Number(cMod.monthly_rate_per_user);
      const monthly =
        typeof liveRate === 'number' && Number.isFinite(liveRate) && liveRate >= 0
          ? liveRate
          : Number.isFinite(fallbackRate) && fallbackRate >= 0
            ? fallbackRate
            : 99;
      const yearly = getDiscountedPrice(monthly, yearlyDiscountPct);
      const oneTimeSetup = Number(cMod.one_time_setup_rate || 0);

      let matched = false;
      for (const cat of modularCategories) {
        const idx = cat.modules.findIndex((m) => m.processCode === code);
        if (idx >= 0) {
          cat.modules[idx] = {
            ...cat.modules[idx],
            name: cMod.display_name || cat.modules[idx].name,
            features: cMod.description || cat.modules[idx].features,
            monthly,
            yearly,
            ...(oneTimeSetup > 0 ? { oneTimeSetup } : {}),
          };
          matched = true;
          break;
        }
      }

      if (!matched) {
        const targetCategoryId = resolveCategoryId(cMod.category);
        const targetCategory =
          modularCategories.find((cat) => cat.id === targetCategoryId) || modularCategories[modularCategories.length - 1];

        targetCategory.modules.push({
          id: code.toLowerCase(),
          processCode: code,
          name: cMod.display_name || code,
          monthly,
          yearly,
          ...(oneTimeSetup > 0 ? { oneTimeSetup } : {}),
          features: cMod.description || 'Custom business module configured in SPC Workspace',
          isCustomAdded: true,
        });
      }
    }

    // 4. Compute live combo savings and update combo module label if changed
    const allModules = modularCategories.flatMap((cat) => cat.modules);
    const rateByCode = Object.fromEntries(allModules.map((m) => [m.processCode, m.monthly]));

    const leadRate = rateByCode.LEADS_ONLY ?? 199;
    const callingRate = rateByCode.CALLING_STANDALONE ?? 249;
    const comboRate = rateByCode.LEADS_WITH_CALLING ?? 399;
    const comboSavings = Math.max(0, leadRate + callingRate - comboRate);

    if (comboSavings !== 49) {
      for (const cat of modularCategories) {
        const comboMod = cat.modules.find((m) => m.id === 'lead-calling-combo');
        if (comboMod) {
          comboMod.name =
            comboSavings > 0
              ? `Lead Management + Direct Cloud Calling (Combo — Save ₹${comboSavings})`
              : 'Lead Management + Direct Cloud Calling (Combo)';
        }
      }
    }

    // 5. Recompute Ready-Made Bundles from live module rates
    const readyBundles = READY_BUNDLES.map((bundle) => {
      let monthly = bundle.monthly;

      if (bundle.processCodes === 'ALL_ACTIVE') {
        monthly = allModules
          .filter((m) => m.processCode !== 'LEADS_ONLY' && m.processCode !== 'CALLING_STANDALONE')
          .reduce((sum, m) => sum + m.monthly, 0);
      } else if (Array.isArray(bundle.processCodes) && bundle.processCodes.length > 0) {
        monthly = bundle.processCodes.reduce((sum, code) => sum + (rateByCode[code] ?? 0), 0);
      }

      return {
        ...bundle,
        monthly,
        yearly: getDiscountedPrice(monthly, yearlyDiscountPct),
      };
    });

    const lowestMonthlyRate = allModules.length > 0 ? Math.min(...allModules.map((m) => m.monthly)) : 79;
    const lowestYearlyRate = allModules.length > 0 ? Math.min(...allModules.map((m) => m.yearly)) : 63;
    const highestBundleRate = readyBundles.length > 0 ? Math.max(...readyBundles.map((b) => b.monthly)) : 1896;

    return {
      billingCycles,
      readyBundles,
      modularCategories,
      lowestMonthlyRate,
      lowestYearlyRate,
      highestBundleRate,
      totalModuleCount: allModules.length,
      comboSavings,
      isLiveSynced: true,
      updatedAt: config.updated_at || null,
    };
  } catch (err) {
    console.error('❌ getLiveSpcPricing unexpected error:', err);
    return buildStaticFallback();
  }
}
