/**
 * Product page: one coffee, chosen by the address.
 *
 * product.html?id=kenya-nyeri → the coffee with id "kenya-nyeri".
 * One HTML file serves all coffees; this module fills it in from
 * products.js. An unknown or missing id shows "Coffee not found".
 *
 * The form (bag size + quantity) is the source of truth again: the price
 * and the button text are always computed from what the form shows.
 * The sections below the form are drawn by product-info.js.
 */
import { t, getLanguage, getLocale, formatPrice, formatWeight, onLanguageChange } from './i18n.js';
import { MAX_QUANTITY } from './cart.js';
import { renderProductInfo } from './product-info.js';
import { renderRelated } from './related.js';
import { productUrl } from './catalog.js';

/** Keeps a number between 1 and MAX_QUANTITY. */
const clamp = (number) => Math.min(MAX_QUANTITY, Math.max(1, number));

/**
 * Returns the <meta> or <link> in <head> with this attribute value,
 * creating it first if the page doesn't have one.
 * headTag('link', 'rel', 'canonical') → <link rel="canonical">
 */
function headTag(tag, attribute, value) {
  let element = document.head.querySelector(`${tag}[${attribute}="${value}"]`);
  if (!element) {
    element = document.createElement(tag);
    element.setAttribute(attribute, value);
    document.head.append(element);
  }
  return element;
}

/**
 * The search result snippet for this coffee, built from its data:
 * "Nyeri: washed specialty coffee from Kenya. Tasting notes: blackcurrant,
 * grapefruit and hibiscus. Whole bean in 250 g or 1 kg bags."
 */
function describe(product) {
  const locale = getLocale();
  const lower = (text) => text.toLocaleLowerCase(locale);
  // conjunction joins with "and" / "a", disjunction with "or" / "alebo".
  const list = (items, type) => new Intl.ListFormat(locale, { type }).format(items);

  return t('meta.productDescription', {
    name: product.name,
    origin: t(`origin.${product.origin}`),
    process: lower(t(`process.${product.process}`)),
    notes: lower(list(product.notes[getLanguage()], 'conjunction')),
    sizes: list(product.sizes.map((size) => formatWeight(size.weight)), 'disjunction'),
  });
}

/**
 * @param {import('../data/products.js').Product[]} products
 * @param {{ add: Function }} cart  What initCart() returned.
 */
export function initProductPage(products, cart) {
  const page = document.getElementById('product');
  const missing = document.getElementById('product-missing');
  const crumb = document.querySelector('.breadcrumbs__current');
  if (!page || !missing || !crumb) return;

  // URLSearchParams reads the part after "?": ?id=kenya-nyeri → "kenya-nyeri".
  const id = new URLSearchParams(window.location.search).get('id');
  const product = products.find((item) => item.id === id);

  if (!product) {
    missing.hidden = false;
    // "Not found" is a valid page for the server (status 200), so search
    // engines are told not to list it.
    headTag('meta', 'name', 'robots').content = 'noindex';
    const renderMissing = () => {
      crumb.textContent = t('product.notFound');
      document.title = `${t('product.notFound')} — ROAST`;
    };
    renderMissing();
    onLanguageChange(renderMissing);
    return;
  }

  // Finds an element inside the product article.
  const find = (selector) => page.querySelector(selector);
  const form = find('#product-form');
  const sizeList = find('#size-options');
  const quantity = find('#product-quantity');
  const decrease = find('[data-step="-1"]');
  const increase = find('[data-step="1"]');
  const addButton = find('.product__add');

  // ---- Parts that don't depend on the language: set once --------------------

  // The one address of this page for search engines, built from the id
  // only: product.html?id=kenya-nyeri&utm_source=… counts as the same page.
  // new URL(relative, base) turns the relative address into a full one on
  // the current domain.
  headTag('link', 'rel', 'canonical').href = new URL(productUrl(product), window.location.href).href;

  crumb.textContent = product.name;
  find('.product__title').textContent = product.name;
  find('.bag').classList.add(`bag--${product.roast}`);
  find('.bag__name').textContent = product.name;
  find('.roast-level').classList.add(`roast-level--${product.roast}`);
  quantity.max = MAX_QUANTITY;

  // One radio button per bag size. The <input> is visually hidden but still
  // focusable; its <label> is the visible "card". A click on the label
  // selects the input because label.htmlFor matches input.id.
  const priceLabels = product.sizes.map((size, index) => {
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'size';
    input.value = size.weight;
    input.id = `size-${size.weight}`;
    input.className = 'size-option__input visually-hidden';
    input.checked = index === 0; // the default size

    const label = document.createElement('label');
    label.className = 'size-option';
    label.htmlFor = input.id;
    const weight = document.createElement('span');
    weight.className = 'size-option__weight';
    weight.textContent = formatWeight(size.weight);
    const price = document.createElement('span');
    price.className = 'size-option__price';
    label.append(weight, price);

    sizeList.append(input, label);
    return { size, price };
  });

  // ---- Reading the form ------------------------------------------------------

  /** The chosen size. form.elements.size is all radios named "size";
      its .value is the value of the checked one. */
  const selectedSize = () =>
    product.sizes.find((size) => size.weight === Number(form.elements.size.value));

  /** The quantity as a whole number from 1 to 10, whatever was typed. */
  function readQuantity() {
    const number = Number.parseInt(quantity.value, 10);
    return Number.isNaN(number) ? 1 : clamp(number);
  }

  // ---- Drawing ----------------------------------------------------------------

  /** Price, button text and the − / + states: they follow the form. */
  function update() {
    const size = selectedSize();
    const count = readQuantity();

    const price = find('.product__price');
    const perBag = document.createElement('span');
    perBag.className = 'product__weight';
    perBag.textContent = ` / ${formatWeight(size.weight)}`;
    price.replaceChildren(formatPrice(size.price), perBag);

    addButton.textContent = t('product.add', { price: formatPrice(size.price * count) });
    decrease.disabled = count <= 1;
    increase.disabled = count >= MAX_QUANTITY;
  }

  /** Everything that changes with the language. */
  function render() {
    const origin = t(`origin.${product.origin}`);
    const roast = t(`roast.${product.roast}`);

    document.title = `${product.name} — ROAST`;
    headTag('meta', 'name', 'description').content = describe(product);
    find('.product__meta').textContent = `${origin} · ${t(`process.${product.process}`)}`;
    find('.product__notes').textContent = product.notes[getLanguage()].join('\u00A0· ');
    find('.roast-level__label').textContent = roast;
    find('.bag__origin').textContent = origin;
    find('.bag__roast').textContent = roast;

    // Prices are written differently in English and Slovak.
    for (const { size, price } of priceLabels) {
      price.textContent = formatPrice(size.price);
    }
    renderProductInfo(page, product); // origin, flavour, process, brewing
    renderRelated(product, products);   // "You may also like"
    update();
  }

  // ---- Events -----------------------------------------------------------------

  // A size was chosen: the "change" event bubbles up from the radio.
  form.addEventListener('change', (event) => {
    // A typed quantity is corrected when the field is left (change event).
    if (event.target === quantity) quantity.value = readQuantity();
    update();
  });

  // While typing, the button already shows the new total.
  quantity.addEventListener('input', update);

  // − and +
  for (const button of [decrease, increase]) {
    button.addEventListener('click', () => {
      quantity.value = clamp(readQuantity() + Number(button.dataset.step));
      update();
      // At 1 or 10 the pressed button becomes disabled and would lose the
      // focus; move it to the number so keyboard users stay in the form.
      if (button.disabled) quantity.focus();
    });
  }

  form.addEventListener('submit', (event) => {
    // Nothing is sent anywhere: the cart lives in this browser.
    event.preventDefault();
    cart.add(product.id, selectedSize().weight, readQuantity());
    quantity.value = 1;
    update();
  });

  onLanguageChange(render);
  render();
  page.hidden = false;
}
