/**
 * Catalog: turns product data into product cards on the page.
 *
 * The card's HTML lives in index.html as <template id="product-card-template">.
 * This module copies that template once per product and fills in the text,
 * so the markup stays in HTML and the logic stays in JavaScript.
 */

// TEMPORARY English labels for the data keys. Stage 11 moves them into
// i18n.js together with the Slovak versions. Exported: filters.js uses
// them for the select options and the search.
export const LABELS = {
  origin: {
    ethiopia: 'Ethiopia',
    kenya: 'Kenya',
    rwanda: 'Rwanda',
    colombia: 'Colombia',
    guatemala: 'Guatemala',
    'costa-rica': 'Costa Rica',
    brazil: 'Brazil',
    indonesia: 'Indonesia',
  },
  process: {
    washed: 'Washed',
    natural: 'Natural',
    honey: 'Honey',
    'wet-hulled': 'Wet-hulled',
  },
  roast: {
    light: 'Light roast',
    medium: 'Medium roast',
    dark: 'Dark roast',
  },
};

// Intl.NumberFormat knows how each locale writes money: symbol, its position,
// decimal separator. 'en-IE' (English, Ireland) gives "€14.50".
const priceFormat = new Intl.NumberFormat('en-IE', {
  style: 'currency',
  currency: 'EUR',
});

/** Cents → display price: 1450 → "€14.50". */
export function formatPrice(cents) {
  return priceFormat.format(cents / 100);
}

/**
 * Builds one card from the template.
 * @param {HTMLTemplateElement} template
 * @param {import('../data/products.js').Product} product
 * @returns {DocumentFragment}
 */
function createCard(template, product) {
  // cloneNode(true) copies the template's content with all its children.
  const card = template.content.cloneNode(true);

  // Finds an element inside this card only, not in the whole document.
  const find = (selector) => card.querySelector(selector);

  const origin = LABELS.origin[product.origin];
  const roast = LABELS.roast[product.roast];

  // textContent inserts plain text: any "<" in the data is shown as a
  // character and never becomes HTML, so the data cannot break the page.
  find('.bag').classList.add(`bag--${product.roast}`);
  find('.bag__name').textContent = product.name;
  find('.bag__origin').textContent = origin;
  find('.bag__roast').textContent = roast;

  find('.product-card__meta').textContent = `${origin} · ${LABELS.process[product.process]}`;
  find('.product-card__title').textContent = product.name;
  //   is a non-breaking space: the "·" never starts a new line.
  find('.product-card__notes').textContent = product.notes.en.join(' · ');

  find('.roast-level').classList.add(`roast-level--${product.roast}`);
  find('.roast-level__label').textContent = roast;

  find('.product-card__amount').textContent = formatPrice(product.price);
  find('.product-card__weight').textContent = `/ ${product.weight} g`;

  // The cart (stage 10) reads data-product-id to know which coffee was added.
  find('.product-card__add').dataset.productId = product.id;
  find('.product-card__add-name').textContent = product.name;

  return card;
}

/**
 * Replaces the grid's content with one card per product.
 * Stage 9 calls it again with a filtered and sorted list.
 * @param {import('../data/products.js').Product[]} list
 */
export function renderCatalog(list) {
  const grid = document.getElementById('product-grid');
  const template = document.getElementById('product-card-template');
  if (!grid || !template) return;

  // Build all cards in a fragment first, then put them on the page in one
  // step: the browser recalculates the layout once instead of once per card.
  const fragment = document.createDocumentFragment();
  for (const product of list) {
    fragment.append(createCard(template, product));
  }

  // replaceChildren removes the old cards and inserts the new ones.
  grid.replaceChildren(fragment);
}
