/**
 * Catalog: turns product data into product cards on the page.
 *
 * The card's HTML lives in index.html as <template id="product-card-template">.
 * This module copies that template once per product and fills in the text,
 * so the markup stays in HTML and the logic stays in JavaScript.
 * Every visible word comes from t(), in the current language.
 */
import { t, getLanguage, formatPrice, formatWeight } from './i18n.js';

/** Address of a coffee's own page: product.html?id=kenya-nyeri */
export function productUrl(product) {
  // encodeURIComponent makes any text safe inside a URL (spaces, &, ?).
  return `product.html?id=${encodeURIComponent(product.id)}`;
}

/**
 * Builds one card from the template. Exported: the product page draws its
 * "You may also like" cards with it too (related.js).
 * @param {HTMLTemplateElement} template
 * @param {import('../data/products.js').Product} product
 * @returns {DocumentFragment}
 */
export function createCard(template, product) {
  // cloneNode(true) copies the template's content with all its children.
  const card = template.content.cloneNode(true);

  // Finds an element inside this card only, not in the whole document.
  const find = (selector) => card.querySelector(selector);

  // Data keys ('ethiopia', 'light') become words in the current language.
  const origin = t(`origin.${product.origin}`);
  const roast = t(`roast.${product.roast}`);

  // textContent inserts plain text: any "<" in the data is shown as a
  // character and never becomes HTML, so the data cannot break the page.
  find('.bag').classList.add(`bag--${product.roast}`);
  find('.bag__name').textContent = product.name;
  find('.bag__origin').textContent = origin;
  find('.bag__roast').textContent = roast;

  find('.product-card__meta').textContent = `${origin} · ${t(`process.${product.process}`)}`;
  // The name is a link to the coffee's page. CSS stretches its click
  // area over the whole card, so the bag and the notes are clickable too.
  const link = find('.product-card__link');
  link.href = productUrl(product);
  link.textContent = product.name;
  // \u00A0 is a non-breaking space: the "·" never starts a new line.
  find('.product-card__notes').textContent = product.notes[getLanguage()].join('\u00A0· ');

  find('.roast-level').classList.add(`roast-level--${product.roast}`);
  find('.roast-level__label').textContent = roast;

  // The card shows the default (first) bag size.
  const [size] = product.sizes;
  find('.product-card__amount').textContent = formatPrice(size.price);
  find('.product-card__weight').textContent = `/ ${formatWeight(size.weight)}`;

  // The cart reads data-product-id to know which coffee was added
  // (in the default size).
  // Visible text "Add" is short; the full name for screen readers says
  // which coffee, and starts with the visible word, as WCAG asks.
  const add = find('.product-card__add');
  add.dataset.productId = product.id;
  add.textContent = t('card.add');
  add.setAttribute('aria-label', t('card.addLabel', { name: product.name }));

  return card;
}

/**
 * Replaces the grid's content with one card per product.
 * filters.js calls it on every search, filter, sort or language change.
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
