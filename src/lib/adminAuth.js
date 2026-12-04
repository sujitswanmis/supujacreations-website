import crypto from 'crypto';

export const SESSION_COOKIE_NAME = 'spc_analytics_session';
export const SESSION_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

function getAdminPassword() {
  let raw = (process.env.ADMIN_ANALYTICS_PASSWORD || '').trim();
  if (
    (raw.startsWith('"') && raw.endsWith('"')) ||
    (raw.startsWith("'") && raw.endsWith("'"))
  ) {
    raw = raw.slice(1, -1).trim();
  }
  return raw;
}

function getSigningSecret() {
  return String(
    process.env.ADMIN_ANALYTICS_SECRET ||
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      getAdminPassword()
  ).trim();
}

export function isAdminConfigured() {
  return Boolean(getAdminPassword());
}

export function verifyAdminPassword(input) {
  const expected = getAdminPassword();
  if (!expected || typeof input !== 'string') return false;
  const trimmed = input.trim();
  const a = Buffer.from(trimmed);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function createSessionToken() {
  const secret = getSigningSecret();
  if (!secret) return '';
  const expiresAt = Date.now() + SESSION_MAX_AGE_SECONDS * 1000;
  const payload = String(expiresAt);
  const sig = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token) {
  if (!token || typeof token !== 'string') return false;
  const secret = getSigningSecret();
  if (!secret) return false;

  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;

  const expiresAt = Number(payload);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) return false;

  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');

  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function isRequestAuthenticated(req) {
  if (!isAdminConfigured()) return false;
  const token = req.cookies?.get?.(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}
