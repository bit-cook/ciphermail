import en from './locales/en.js';
import zhCN from './locales/zh-CN.js';

export const DEFAULT_LOCALE = 'zh-CN';
export const SUPPORTED_LOCALES = ['zh-CN', 'en'];
export const STORAGE_KEY = 'ciphermail-locale';

const DICTIONARIES = { en, 'zh-CN': zhCN };

export function normalizeLocale(value) {
  const text = String(value || '');
  if (/^zh/i.test(text)) return 'zh-CN';
  if (/^en/i.test(text)) return 'en';
  return DEFAULT_LOCALE;
}

export function getLocale() {
  if (typeof window !== 'undefined' && window.__CIPHERMAIL_LOCALE__)
    return normalizeLocale(window.__CIPHERMAIL_LOCALE__);
  try {
    return normalizeLocale(localStorage.getItem(STORAGE_KEY));
  } catch (_) {
    return DEFAULT_LOCALE;
  }
}

export function localeTag(locale = getLocale()) {
  return normalizeLocale(locale) === 'zh-CN' ? 'zh-CN' : 'en-GB';
}

export function setLocale(value) {
  const next = normalizeLocale(value);
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch (_) {}
  const url = new URL(location.href);
  if (url.searchParams.has('lang')) url.searchParams.set('lang', next);
  location.assign(url.toString());
}

export function t(key, vars = {}) {
  const locale = getLocale();
  const dict = DICTIONARIES[locale] || DICTIONARIES[DEFAULT_LOCALE];
  let lookup = key;
  if (vars.count != null) {
    let rule = 'other';
    try {
      rule = new Intl.PluralRules(localeTag(locale)).select(Number(vars.count));
    } catch (_) {}
    if (dict[`${key}_${rule}`] != null) lookup = `${key}_${rule}`;
  }
  let value = dict[lookup] ?? DICTIONARIES.en[lookup] ?? DICTIONARIES.en[key] ?? key;
  return String(value).replace(/\{(\w+)\}/g, (match, name) =>
    Object.prototype.hasOwnProperty.call(vars, name) ? String(vars[name]) : match,
  );
}

export function formatDate(value, options = {}) {
  const date = value instanceof Date ? value : new Date(value);
  return new Intl.DateTimeFormat(localeTag(), options).format(date);
}

export function formatNumber(value, options = {}) {
  return new Intl.NumberFormat(localeTag(), options).format(Number(value) || 0);
}

export function formatCurrency(value, currency = 'USD') {
  return new Intl.NumberFormat(localeTag(), { style: 'currency', currency }).format(
    Number(value) || 0,
  );
}

function applyAttributes(el) {
  const spec = el.getAttribute('data-i18n-attr');
  if (!spec) return;
  for (const part of spec.split(';')) {
    const at = part.indexOf(':');
    if (at < 1) continue;
    const attr = part.slice(0, at).trim();
    const key = part.slice(at + 1).trim();
    if (attr && key) el.setAttribute(attr, t(key));
  }
}

function varsFor(el) {
  const raw = el.getAttribute('data-i18n-vars');
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch (_) {
    return {};
  }
}

export function applyDocumentTranslations(root = document) {
  root.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = t(el.getAttribute('data-i18n'), varsFor(el));
  });
  root.querySelectorAll('[data-i18n-html]').forEach(el => {
    el.innerHTML = t(el.getAttribute('data-i18n-html'), varsFor(el));
  });
  root.querySelectorAll('[data-i18n-attr]').forEach(el => {
    const vars = varsFor(el);
    const spec = el.getAttribute('data-i18n-attr');
    for (const part of spec.split(';')) {
      const at = part.indexOf(':');
      if (at < 1) continue;
      const attr = part.slice(0, at).trim();
      const key = part.slice(at + 1).trim();
      if (attr && key) el.setAttribute(attr, t(key, vars));
    }
  });
}

function updateLocaleButtons() {
  const current = getLocale();
  document.querySelectorAll('[data-ciphermail-locale]').forEach(button => {
    button.setAttribute(
      'aria-current',
      String(button.getAttribute('data-ciphermail-locale') === current),
    );
  });
}

function initDocument() {
  applyDocumentTranslations();
  updateLocaleButtons();
  document.addEventListener('click', event => {
    const button = event.target.closest?.('[data-ciphermail-locale]');
    if (!button) return;
    event.preventDefault();
    setLocale(button.getAttribute('data-ciphermail-locale'));
  });
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading')
    document.addEventListener('DOMContentLoaded', initDocument);
  else initDocument();
}
