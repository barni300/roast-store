/**
 * Search, filters and sort for the catalog.
 *
 * The form is the single source of truth: on every change we read its
 * current values, build the visible list from the FULL product list and
 * render it again. Nothing is remembered between changes, so the page can
 * never get out of sync with what the form shows.
 */
import { renderCatalog } from './catalog.js';
import { t, getLanguage, onLanguageChange } from './i18n.js';

// Roast levels in their natural order, for the Roast select.
const ROASTS = ['light', 'medium', 'dark'];

/**
 * Prepares text for comparison: lower case and without accents,
 * so "tarrazu" finds "Tarrazú" and "cokolada" finds "čokoláda".
 * NFD splits "ú" into "u" + a combining accent (U+0301); the regular
 * expression then removes every combining accent (U+0300–U+036F).
 */
function normalize(text) {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

/**
 * All the text a shopper might search for in one product, as one string.
 * Only the current language: the search finds what the page shows.
 */
function searchableText(product) {
  return normalize([
    product.name,
    t(`origin.${product.origin}`),
    t(`process.${product.process}`),
    t(`roast.${product.roast}`),
    ...product.notes[getLanguage()],
  ].join(' '));
}

/**
 * Keeps the products that match every criterion.
 * The search is split into words, and each word must appear somewhere:
 * "ethiopia light" finds the light-roast Ethiopian coffee.
 */
function filterProducts(list, { search, origin, roast }) {
  const words = normalize(search).split(/\s+/).filter(Boolean);

  return list.filter((product) => {
    if (origin && product.origin !== origin) return false;
    if (roast && product.roast !== roast) return false;

    const text = searchableText(product);
    return words.every((word) => text.includes(word));
  });
}

/**
 * Returns a sorted COPY. Array.prototype.sort changes the array it is
 * called on, and the original order is what "Featured" shows, so we sort
 * a copy made with the spread syntax [...list].
 */
function sortProducts(list, sort) {
  // Compare the default (first) bag size: the price the card shows.
  const price = (product) => product.sizes[0].price;
  const sorted = [...list];
  if (sort === 'price-asc') sorted.sort((a, b) => price(a) - price(b));
  if (sort === 'price-desc') sorted.sort((a, b) => price(b) - price(a));
  return sorted;
}

/** Reads the form into a plain object: { search, origin, roast, sort }. */
function readCriteria(form) {
  const data = new FormData(form);
  return {
    search: data.get('search').trim(),
    origin: data.get('origin'),
    roast: data.get('roast'),
    sort: data.get('sort'),
  };
}

/** Text for the status line above the grid. */
function describeCount(shown, total) {
  if (shown === 0) return t('filters.none');
  if (shown === total) return t('filters.countAll', { count: total });
  return t('filters.countSome', { shown, total });
}

/**
 * Fills a select with [value, text] pairs after its first "All …" option.
 * Called again on a language change, so it first removes the old ones,
 * and keeps the shopper's choice.
 */
function setOptions(select, entries) {
  const chosen = select.value;
  // options.length = 1 removes every option except the first.
  select.options.length = 1;
  for (const [value, text] of entries) {
    select.append(new Option(text, value));
  }
  select.value = chosen;
}

/**
 * @param {import('../data/products.js').Product[]} products
 */
export function initFilters(products) {
  const form = document.getElementById('catalog-filters');
  const count = document.getElementById('catalog-count');
  const clearButton = document.getElementById('catalog-clear');

  // Without the form, still show the full catalog.
  if (!form || !count || !clearButton) {
    renderCatalog(products);
    return;
  }

  // form.elements gives the controls by their name attribute.
  const { search, origin, roast } = form.elements;

  // Only countries that are in the data. new Set(...) removes duplicates
  // (three coffees can share a country).
  const originKeys = [...new Set(products.map((product) => product.origin))];

  /** Option texts in the current language. */
  function fillOptions() {
    // Countries sorted by their name in the current language:
    // "Brazil, Colombia…" in English, "Brazília, Etiópia…" in Slovak.
    // localeCompare with the language knows its alphabet (č after c).
    const lang = getLanguage();
    setOptions(
      origin,
      originKeys
        .map((key) => [key, t(`origin.${key}`)])
        .sort((a, b) => a[1].localeCompare(b[1], lang)),
    );
    setOptions(roast, ROASTS.map((key) => [key, t(`roast.${key}`)]));
  }

  function update() {
    const criteria = readCriteria(form);
    const visible = sortProducts(filterProducts(products, criteria), criteria.sort);

    renderCatalog(visible);
    count.textContent = describeCount(visible.length, products.length);
    clearButton.hidden = !(criteria.search || criteria.origin || criteria.roast);
  }

  // One listener on the form catches every control: the "input" event
  // bubbles up from the search field and the selects.
  form.addEventListener('input', update);

  // Enter in the search field would submit the form and reload the page.
  form.addEventListener('submit', (event) => {
    event.preventDefault();
  });

  // Clears the filters but keeps the chosen sort order.
  clearButton.addEventListener('click', () => {
    search.value = '';
    origin.value = '';
    roast.value = '';
    update();
    // The button has just been hidden, and focus would be lost with it.
    // Move it to the search field so keyboard users stay in the catalog.
    search.focus();
  });

  // New language: new option texts, cards and count. Filters stay as chosen.
  onLanguageChange(() => {
    fillOptions();
    update();
  });

  fillOptions();
  update();
}
