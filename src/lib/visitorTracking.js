const BOT_UA_REGEX =
  /bot|crawl|spider|slurp|facebookexternalhit|whatsapp|lighthouse|headless|headlesschrome|playwright|puppeteer|phantomjs|selenium|webdriver|pingdom|uptime|curl|wget|python-requests|go-http-client|axios|node-fetch|undici|datadog|sentry|checkly|gtmetrix|pagespeed|vercel|cloudflare-healthchecks|statuscake|newrelic|google-inspectiontool|bytespider|ahrefs|semrush|mj12bot|dotbot|petalbot|gptbot|claudebot|anthropic-ai|oai-searchbot|perplexitybot|applebot|bingpreview|meta-externalagent|twitterbot|linkedinbot|telegrambot|slackbot|discordbot/i;

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isBotUserAgent(ua = '') {
  if (!ua || typeof ua !== 'string') return false;
  return BOT_UA_REGEX.test(ua);
}

export function cleanString(val, maxLen = 250) {
  if (val === null || val === undefined) return '';
  return String(val).trim().slice(0, maxLen);
}

export function clampInt(val, min, max) {
  const num = Number(val);
  if (!Number.isFinite(num)) return min;
  return Math.max(min, Math.min(max, Math.round(num)));
}

export function isValidUuid(val) {
  return typeof val === 'string' && UUID_REGEX.test(val.trim());
}

export function parseUserAgent(ua = '') {
  const str = String(ua || '');
  let device = 'Desktop';
  if (/ipad|tablet|playbook|silk|(android(?!.*mobile))/i.test(str)) {
    device = 'Tablet';
  } else if (
    /mobile|iphone|ipod|android.*mobile|windows phone|blackberry|opera mini/i.test(
      str
    )
  ) {
    device = 'Mobile';
  }

  let browser = 'Other';
  if (/edg\//i.test(str)) browser = 'Edge';
  else if (/opr\/|opera/i.test(str)) browser = 'Opera';
  else if (/samsungbrowser/i.test(str)) browser = 'Samsung Browser';
  else if (/chrome|crios/i.test(str) && !/edg\//i.test(str)) browser = 'Chrome';
  else if (/firefox|fxios/i.test(str)) browser = 'Firefox';
  else if (/safari/i.test(str) && !/chrome|crios/i.test(str)) browser = 'Safari';

  let os = 'Other';
  if (/windows/i.test(str)) os = 'Windows';
  else if (/android/i.test(str)) os = 'Android';
  else if (/iphone|ipad|ipod/i.test(str)) os = 'iOS';
  else if (/mac os x|macintosh/i.test(str)) os = 'macOS';
  else if (/linux/i.test(str)) os = 'Linux';

  return { device, browser, os };
}

function safeDecode(value) {
  if (!value) return '';
  try {
    return decodeURIComponent(value);
  } catch {
    return String(value);
  }
}

export function extractGeo(headers) {
  const country = cleanString(
    headers.get('x-vercel-ip-country') || headers.get('cf-ipcountry') || '',
    16
  );
  const region = cleanString(
    safeDecode(headers.get('x-vercel-ip-country-region') || ''),
    100
  );
  const city = cleanString(
    safeDecode(
      headers.get('x-vercel-ip-city') || headers.get('cf-ipcity') || ''
    ),
    100
  );
  return { country, region, city };
}

export function classifySource(referrer, utmSource) {
  const utm = cleanString(utmSource, 100);
  if (utm) {
    const low = utm.toLowerCase();
    if (low.includes('google')) return 'Google';
    if (low.includes('instagram') || low === 'ig') return 'Instagram';
    if (low.includes('facebook') || low === 'fb' || low === 'meta')
      return 'Facebook';
    if (low.includes('whatsapp') || low === 'wa') return 'WhatsApp';
    if (low.includes('linkedin')) return 'LinkedIn';
    if (low.includes('youtube') || low === 'yt') return 'YouTube';
    return utm;
  }

  const ref = cleanString(referrer, 400);
  if (!ref) return 'Direct';

  try {
    const host = new URL(ref).hostname.replace(/^www\./i, '').toLowerCase();
    if (!host || host === 'supujacreations.com') return 'Direct';
    if (host.includes('google.')) return 'Google';
    if (host.includes('instagram.com') || host === 'l.instagram.com')
      return 'Instagram';
    if (
      host.includes('facebook.com') ||
      host === 'l.facebook.com' ||
      host === 'lm.facebook.com' ||
      host === 'm.facebook.com'
    )
      return 'Facebook';
    if (host.includes('whatsapp.com') || host === 'wa.me') return 'WhatsApp';
    if (host.includes('linkedin.com') || host === 'lnkd.in') return 'LinkedIn';
    if (host.includes('youtube.com') || host === 'youtu.be') return 'YouTube';
    if (host.includes('bing.com')) return 'Bing';
    return host;
  } catch {
    return 'Referral';
  }
}

export function isMissingTableError(error) {
  if (!error) return false;
  const code = String(error.code || '');
  const msg = String(error.message || '');
  return (
    code === '42P01' ||
    msg.includes('does not exist') ||
    msg.includes('Could not find the table')
  );
}
