/**
 * Localization (i18n = "i" + 18 letters + "n"): English and Slovak.
 *
 * - t('key') returns the text for the current language.
 * - Texts written in index.html are marked with data-i18n attributes;
 *   applyTranslations() replaces them when the language changes.
 * - Texts that JavaScript draws (cards, cart, counts) are drawn again:
 *   other modules subscribe with onLanguageChange().
 * - The choice is saved in LocalStorage and used on the next visit.
 */
import { translations } from '../data/translations.js';

const STORAGE_KEY = 'roast-lang';
const CHANGE_EVENT = 'roast:languagechange';

// Language → locale for numbers and plurals. Slovak euros look like
// "14,50 €"; English (Ireland, also a euro country) like "€14.50".
const LOCALES = { en: 'en-IE', sk: 'sk-SK' };
const LANGUAGES = Object.keys(LOCALES);

let current = 'en';
let pluralRules = new Intl.PluralRules(LOCALES.en);
let priceFormat = new Intl.NumberFormat(LOCALES.en, { style: 'currency', currency: 'EUR' });

export function getLanguage() {
  return current;
}

/** The locale of the current language ('en-IE' or 'sk-SK'), for Intl. */
export function getLocale() {
  return LOCALES[current];
}

/**
 * Returns the translated text for a key.
 * params fill the {placeholders}; params.count also picks the plural form.
 * A key missing in Slovak falls back to English; a key missing everywhere
 * is shown as is, so the mistake is visible on the page.
 */
export function t(key, params = {}) {
  let text = translations[current][key] ?? translations.en[key];

  if (text === undefined) {
    console.warn(`Missing translation: ${key}`);
    return key;
  }

  // An object means plural forms: Intl.PluralRules tells which one this
  // number needs in this language ('one', 'few', 'other', ...).
  if (typeof text === 'object') {
    text = text[pluralRules.select(params.count)] ?? text.other;
  }

  // Replace every {name} with params.name. Unknown placeholders stay.
  return text.replace(/\{(\w+)\}/g, (match, name) => params[name] ?? match);
}

/** Cents → price in the current language: "€14.50" or "14,50 €". */
export function formatPrice(cents) {
  return priceFormat.format(cents / 100);
}

/** Grams → bag size: 250 → "250 g", 1000 → "1 kg". */
export function formatWeight(grams) {
  return grams >= 1000 ? `${grams / 1000} kg` : `${grams} g`;
}

/** Lets a module redraw its texts after the language changes. */
export function onLanguageChange(callback) {
  document.addEventListener(CHANGE_EVENT, callback);
}

/**
 * Translates the texts written in index.html:
 * - data-i18n="key" replaces the element's text;
 * - data-i18n-attr="attribute:key; attribute:key" sets attributes
 *   (placeholder, alt, aria-label, the meta description's content).
 */
function applyTranslations() {
  for (const element of document.querySelectorAll('[data-i18n]')) {
    element.textContent = t(element.dataset.i18n);
  }

  for (const element of document.querySelectorAll('[data-i18n-attr]')) {
    for (const pair of element.dataset.i18nAttr.split(';')) {
      const [attribute, key] = pair.split(':').map((part) => part.trim());
      element.setAttribute(attribute, t(key));
    }
  }
}

/** Marks the active button in the EN / SK switch. */
function updateSwitch() {
  for (const button of document.querySelectorAll('[data-lang]')) {
    button.setAttribute('aria-pressed', String(button.dataset.lang === current));
  }
}

/** Sets the language and translates everything written in index.html. */
function setLanguage(lang) {
  current = lang;
  pluralRules = new Intl.PluralRules(LOCALES[lang]);
  priceFormat = new Intl.NumberFormat(LOCALES[lang], { style: 'currency', currency: 'EUR' });

  // lang on <html> tells screen readers which pronunciation to use,
  // and browsers which rules to use for hyphens and quotes.
  document.documentElement.lang = lang;

  applyTranslations();
  updateSwitch();
}

/**
 * First visit: the browser's language (Slovak if it starts with "sk",
 * otherwise English). Later visits: the language the shopper chose.
 */
function detectLanguage() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (LANGUAGES.includes(saved)) return saved;
  } catch {
    // Storage blocked: fall through to the browser's language.
  }
  return navigator.language.toLowerCase().startsWith('sk') ? 'sk' : 'en';
}

/** Must run before the other modules: they call t() as they draw. */
export function initI18n() {
  // No change event here: the other modules have not drawn anything yet.
  setLanguage(detectLanguage());

  // EN / SK buttons. Only a choice made here is saved: until then the
  // site follows the browser's language.
  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-lang]');
    if (!button || button.dataset.lang === current) return;

    setLanguage(button.dataset.lang);
    // A custom event: every module that called onLanguageChange() hears
    // it and draws its texts again in the new language.
    document.dispatchEvent(new CustomEvent(CHANGE_EVENT));
    try {
      localStorage.setItem(STORAGE_KEY, current);
    } catch {
      // Storage blocked: the language still changes for this visit.
    }
  });
}
