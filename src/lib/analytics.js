export const GA_MEASUREMENT_ID =
  process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || 'G-MBJDNP1WDH';

export const CLARITY_PROJECT_ID =
  process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID || 'znnfehunzg';

const VISITOR_STORAGE_KEY = 'supuja_vid';
const SESSION_STORAGE_KEY = 'supuja_sid';
const SESSION_STARTED_KEY = 'supuja_sid_started';
const VISITOR_COOKIE_MAX_AGE = 365 * 24 * 60 * 60;

export function generateUuid() {
  if (
    typeof crypto !== 'undefined' &&
    typeof crypto.randomUUID === 'function'
  ) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function readCookie(name) {
  if (typeof document === 'undefined') return '';
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split('=')[1] || '') : '';
}

function writeCookie(name, value, maxAgeSeconds) {
  if (typeof document === 'undefined') return;
  document.cookie = `${name}=${encodeURIComponent(
    value
  )}; path=/; max-age=${maxAgeSeconds}; SameSite=Lax`;
}

export function getVisitorIdentity() {
  if (typeof window === 'undefined') {
    return { visitorId: '', sessionId: '', isNewSession: false };
  }

  let visitorId = '';
  try {
    visitorId = localStorage.getItem(VISITOR_STORAGE_KEY) || '';
  } catch {}
  if (!visitorId) {
    visitorId = readCookie(VISITOR_STORAGE_KEY) || '';
  }
  if (!visitorId) {
    visitorId = generateUuid();
  }
  try {
    localStorage.setItem(VISITOR_STORAGE_KEY, visitorId);
  } catch {}
  writeCookie(VISITOR_STORAGE_KEY, visitorId, VISITOR_COOKIE_MAX_AGE);

  let sessionId = '';
  let isNewSession = false;
  try {
    sessionId = sessionStorage.getItem(SESSION_STORAGE_KEY) || '';
    if (!sessionId) {
      sessionId = generateUuid();
      sessionStorage.setItem(SESSION_STORAGE_KEY, sessionId);
    }
    if (sessionStorage.getItem(SESSION_STARTED_KEY) !== '1') {
      isNewSession = true;
      sessionStorage.setItem(SESSION_STARTED_KEY, '1');
    }
  } catch {
    sessionId = generateUuid();
    isNewSession = true;
  }

  return { visitorId, sessionId, isNewSession };
}

export function sendTrackPayload(payload, useBeacon = false) {
  if (typeof window === 'undefined') return;
  const currentPath = window.location?.pathname || '/';
  if (currentPath.startsWith('/admin')) return;

  const { visitorId, sessionId } = getVisitorIdentity();
  if (!visitorId || !sessionId) return;

  const bodyStr = JSON.stringify({
    visitorId,
    sessionId,
    pagePath: currentPath,
    ...payload,
  });

  try {
    if (useBeacon && typeof navigator?.sendBeacon === 'function') {
      const blob = new Blob([bodyStr], { type: 'text/plain;charset=UTF-8' });
      const sent = navigator.sendBeacon('/api/track', blob);
      if (sent) return;
    }
    fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: bodyStr,
      keepalive: true,
    }).catch(() => {});
  } catch {}
}

/**
 * Safely send a custom event to both Google Analytics 4 and 1st-party /api/track.
 */
export function trackEvent(eventName, params = {}) {
  if (typeof window === 'undefined') return;

  if (typeof window.gtag === 'function') {
    window.gtag('event', eventName, params);
  }

  const label =
    params.link_text ||
    params.form_type ||
    params.lead_id ||
    params.link_url ||
    '';

  sendTrackPayload({
    type: 'event',
    eventName,
    eventLabel: String(label).slice(0, 200),
    eventMeta: params,
  });
}

export function identifyLeadVisitor({ leadId, name, phone } = {}) {
  if (typeof window === 'undefined') return;
  sendTrackPayload({
    type: 'identify_lead',
    leadId: leadId || '',
    name: name || '',
    phone: phone || '',
  });
}
