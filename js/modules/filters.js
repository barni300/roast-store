/**
 * Search, filters and sort for the catalog.
 *
 * The form is the single source of truth: on every change we read its
 * current values, build the visible list from the FULL product list and
 * render it again. Nothing is remembered between changes, so the page can
 * never get out of sync with what the form shows.
 */
import { LABELS, renderCatalog } from './catalog.js';

/**
 * Prepares text for comparison: lower case and without accents,
 * so "tarrazu" finds "Tarrazú" and "KENYA" finds "Kenya".
 * NFD splits "ú" into "u" + a combining accent (U+0301); the regular
 * expression then removes every combining accent (U+0300–U+036F).
 */
function normalize(text) {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

/** All the text a shopper might search for in one product, as one string. */
function searchableText(product) {
  return normalize([
    product.name,
    LABELS.origin[product.origin],
    LABELS.process[product.process],
    LABELS.roast[product.roast],
    ...product.notes.en,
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
  const sorted = [...list];
  if (sort === 'price-asc') sorted.sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') sorted.sort((a, b) => b.price - a.price);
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
  if (shown === 0) return 'No coffee matches your search. Try another word or clear the filters.';
  if (shown === total) return `${total} coffees`;
  return `Showing ${shown} of ${total} coffees`;
}

/** Adds an <option> for each [value, text] pair, after the "All …" option. */
function addOptions(select, entries) {
  for (const [value, text] of entries) {
    select.append(new Option(text, value));
  }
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

  // Origins: only countries that are in the data, sorted by their name.
  // new Set(...) removes duplicates (three coffees can share a country).
  const originKeys = [...new Set(products.map((product) => product.origin))];
  addOptions(
    origin,
    originKeys
      .map((key) => [key, LABELS.origin[key]])
      .sort((a, b) => a[1].localeCompare(b[1])),
  );

  // Roasts keep their natural order: light, medium, dark.
  addOptions(roast, Object.entries(LABELS.roast));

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

  update();
}
