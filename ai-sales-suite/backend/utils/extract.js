// Built-in (no third-party AI) extraction for the Requirement Analyser.
// Pulls budget, timeline and feature list out of raw text using regex + keywords.
const FEATURE_KEYWORDS = [
  'login', 'signup', 'authentication', 'oauth', 'sso',
  'dashboard', 'analytics', 'reports', 'charts',
  'payment', 'checkout', 'billing', 'invoicing', 'subscription',
  'chat', 'messaging', 'notifications', 'email', 'sms',
  'search', 'filter', 'sort',
  'upload', 'file storage', 'cdn',
  'api', 'rest', 'graphql', 'webhook',
  'mobile app', 'ios', 'android', 'react native', 'flutter',
  'web app', 'admin panel', 'cms',
  'machine learning', 'ai', 'recommendation', 'nlp',
  'multi-tenant', 'multi-language', 'i18n',
  'role-based access', 'rbac', 'permissions',
  'kanban', 'calendar', 'scheduler',
  'crm', 'erp', 'pos', 'inventory',
  'video streaming', 'livestream',
  'maps', 'geolocation', 'tracking',
  'iot', 'sensors',
  'pdf export', 'csv export', 'excel'
];

function extractBudget(text) {
  // Matches: $50,000 / 50000 USD / INR 5 lakh / EUR 25000 / 50k / 1.2M
  const t = text.replace(/\s+/g, ' ');
  const patterns = [
    /(?:budget|cost|price|estimate)[^\d$€₹£]{0,30}([$€₹£]?\s?[\d,.]+\s?(?:k|m|million|lakh|crore)?)/i,
    /([$€₹£]\s?[\d,.]+\s?(?:k|m|million)?)/i,
    /(\d[\d,]{3,}\s?(?:USD|EUR|INR|GBP))/i
  ];
  for (const p of patterns) {
    const m = t.match(p);
    if (m) return normaliseAmount(m[1]);
  }
  return null;
}

function normaliseAmount(raw) {
  let s = raw.replace(/[$€₹£,\s]/g, '').toLowerCase();
  let multiplier = 1;
  if (s.endsWith('k')) { multiplier = 1_000; s = s.slice(0, -1); }
  else if (s.endsWith('m') || s.endsWith('million')) { multiplier = 1_000_000; s = s.replace(/(m|million)$/, ''); }
  else if (s.endsWith('lakh')) { multiplier = 100_000; s = s.replace(/lakh$/, ''); }
  else if (s.endsWith('crore')) { multiplier = 10_000_000; s = s.replace(/crore$/, ''); }
  const num = parseFloat(s);
  if (Number.isNaN(num)) return null;
  return Math.round(num * multiplier);
}

function extractTimeline(text) {
  const patterns = [
    /(\d+)\s*(?:to|-)\s*(\d+)\s*(weeks?|months?|days?)/i,
    /(\d+)\s*(weeks?|months?|days?)\b/i,
    /(?:timeline|deadline|delivery)[^\d]{0,20}(\d+)\s*(weeks?|months?|days?)/i
  ];
  for (const p of patterns) {
    const m = text.match(p);
    if (m) {
      if (m.length === 4) return `${m[1]}-${m[2]} ${m[3]}`;
      return `${m[1]} ${m[2]}`;
    }
  }
  return null;
}

function extractFeatures(text) {
  const lower = text.toLowerCase();
  const found = new Set();
  for (const kw of FEATURE_KEYWORDS) {
    if (lower.includes(kw)) found.add(kw);
  }
  // also extract bullet-like lines
  const bullets = text.match(/(?:^|\n)\s*(?:[-*•]|\d+[.)])\s+([^\n]{4,80})/g) || [];
  bullets.slice(0, 8).forEach(b => {
    const clean = b.replace(/(?:^|\n)\s*(?:[-*•]|\d+[.)])\s+/, '').trim();
    if (clean.length < 80) found.add(clean.toLowerCase());
  });
  return Array.from(found).slice(0, 12);
}

function calculateMatch(features, expertise = []) {
  if (!features.length) return 0;
  const exp = expertise.map(e => e.toLowerCase());
  if (!exp.length) return Math.min(85, 50 + features.length * 3);
  let hits = 0;
  for (const f of features) {
    if (exp.some(e => f.includes(e) || e.includes(f))) hits++;
  }
  return Math.min(100, Math.round((hits / features.length) * 100));
}

async function extractFromBuffer(buffer, mimetype) {
  let text = '';
  if (mimetype === 'application/pdf') {
    const pdfParse = require('pdf-parse');
    const data = await pdfParse(buffer);
    text = data.text || '';
  } else if (mimetype.startsWith('image/')) {
    // Built-in extraction has no OCR. Fallback: filename + metadata used by caller.
    text = '';
  } else {
    // text/plain, docx-as-text, etc.
    text = buffer.toString('utf-8');
  }
  return text;
}

module.exports = {
  extractBudget,
  extractTimeline,
  extractFeatures,
  calculateMatch,
  extractFromBuffer
};
