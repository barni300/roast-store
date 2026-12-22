/**
 * Cart: adding, changing and removing products, the cart drawer,
 * the count on the header button, and saving everything in LocalStorage.
 *
 * The cart stores only { id, quantity } pairs. Name and price are always
 * looked up in products.js, so a price change in the data shows up in
 * carts that were saved before it.
 */
import { t, formatPrice, onLanguageChange } from './i18n.js';
import { showToast } from './toast.js';

const STORAGE_KEY = 'roast-cart';
const MAX_QUANTITY = 10; // per coffee; a sensible limit for a small roastery

/**
 * @param {import('../data/products.js').Product[]} products
 */
export function initCart(products) {
  const el = {
    grid: document.getElementById('product-grid'),
    openButton: document.querySelector('.cart-button'),
    badge: document.querySelector('.cart-button__count'),
    dialog: document.getElementById('cart-drawer'),
    title: document.getElementById('cart-title'),
    closeButton: document.querySelector('.cart-drawer__close'),
    empty: document.getElementById('cart-empty'),
    list: document.getElementById('cart-list'),
    footer: document.getElementById('cart-footer'),
    total: document.getElementById('cart-total'),
    status: document.getElementById('cart-status'),
    template: document.getElementById('cart-item-template'),
  };
  // Object.values gives the elements as an array; if any is missing, stop.
  if (Object.values(el).some((element) => !element)) return;

  // A Map finds a product by id directly, without searching the whole array.
  const productsById = new Map(products.map((product) => [product.id, product]));

  /** @type {{id: string, quantity: number}[]} */
  let cart = loadCart();

  // ---- Saving and loading -------------------------------------------------

  /**
   * LocalStorage keeps strings only, so the cart is saved as JSON text.
   * Saved data can be anything (an old format, edited by hand, a product
   * that no longer exists), so we keep only the entries that make sense.
   */
  function loadCart() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (!Array.isArray(saved)) return [];

      return saved
        .filter((item) => productsById.has(item?.id)
          && Number.isInteger(item.quantity) && item.quantity > 0)
        .map((item) => ({ id: item.id, quantity: Math.min(item.quantity, MAX_QUANTITY) }));
    } catch {
      // Invalid JSON or storage blocked by the browser: start with an empty cart.
      return [];
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Storage full or blocked: the cart still works until the page reloads.
    }
  }

  // ---- Drawing --------------------------------------------------------------

  /** Builds one cart line from the template. */
  function createItem({ id, quantity }) {
    const product = productsById.get(id);
    const fragment = el.template.content.cloneNode(true);
    const find = (selector) => fragment.querySelector(selector);

    find('.cart-item').dataset.productId = id;
    find('.cart-item__swatch').classList.add(`bag--${product.roast}`);
    find('.cart-item__name').textContent = product.name;
    find('.cart-item__meta').textContent = `${formatPrice(product.price)} · ${product.weight} g`;
    find('.cart-item__total').textContent = formatPrice(product.price * quantity);
    find('.cart-item__count').textContent = quantity;

    // Icon-like buttons need a name that says what they do and to what.
    const { name } = product;
    find('.cart-item__quantity').setAttribute('aria-label', t('cart.quantityOf', { name }));

    const decrease = find('[data-action="decrease"]');
    decrease.setAttribute('aria-label', t('cart.decrease', { name }));
    decrease.disabled = quantity <= 1; // use Remove to take the last bag out

    const increase = find('[data-action="increase"]');
    increase.setAttribute('aria-label', t('cart.increase', { name }));
    increase.disabled = quantity >= MAX_QUANTITY;

    // The visible word "Remove" is the start of the name, as WCAG asks.
    const remove = find('[data-action="remove"]');
    remove.textContent = t('cart.remove');
    remove.setAttribute('aria-label', t('cart.removeLabel', { name }));

    return fragment;
  }

  /** Brings the header button and the drawer in line with `cart`. */
  function render() {
    const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalCents = cart.reduce(
      (sum, item) => sum + productsById.get(item.id).price * item.quantity,
      0,
    );

    el.openButton.setAttribute('aria-label', t('cart.button', { count: itemCount }));
    el.badge.textContent = itemCount;
    el.badge.hidden = itemCount === 0;

    const fragment = document.createDocumentFragment();
    for (const item of cart) {
      fragment.append(createItem(item));
    }
    el.list.replaceChildren(fragment);

    const isEmpty = cart.length === 0;
    el.empty.hidden = !isEmpty;
    el.list.hidden = isEmpty;
    el.footer.hidden = isEmpty;
    el.total.textContent = formatPrice(totalCents);
  }

  /** Every change goes through here: save, then redraw. */
  function commit() {
    saveCart();
    render();
  }

  // ---- Changing the cart -----------------------------------------------------

  function add(id) {
    const product = productsById.get(id);
    if (!product) return;

    const item = cart.find((entry) => entry.id === id);
    if (item && item.quantity >= MAX_QUANTITY) {
      showToast(t('toast.limit', { max: MAX_QUANTITY, name: product.name }));
      return;
    }

    if (item) {
      item.quantity += 1;
    } else {
      cart.push({ id, quantity: 1 });
    }
    commit();
    showToast(t('toast.added', { name: product.name }));
  }

  function changeQuantity(id, step) {
    const item = cart.find((entry) => entry.id === id);
    if (!item) return;

    // Math.min / Math.max keep the number between 1 and MAX_QUANTITY.
    item.quantity = Math.min(MAX_QUANTITY, Math.max(1, item.quantity + step));
    commit();
    el.status.textContent = t('cart.statusQuantity', {
      name: productsById.get(id).name,
      count: item.quantity,
    });
  }

  function remove(id) {
    cart = cart.filter((entry) => entry.id !== id);
    commit();
    el.status.textContent = t('cart.statusRemoved', { name: productsById.get(id).name });
  }

  /**
   * render() replaced the line the user clicked in, and the focused button
   * went with it. Put focus on the same button in the new line; if it is
   * gone or disabled, on the "+" button; if the line is gone, on the title.
   */
  function restoreFocus(action, id) {
    const row = el.list.querySelector(`[data-product-id="${CSS.escape(id)}"]`);
    const target = row && [
      row.querySelector(`[data-action="${action}"]`),
      row.querySelector('[data-action="increase"]'),
    ].find((button) => button && !button.disabled);

    (target || el.title).focus();
  }

  // ---- Events -----------------------------------------------------------------

  // "Add" buttons: one listener on the grid serves every card, including
  // the cards that filters.js draws again later (event delegation).
  el.grid.addEventListener('click', (event) => {
    const button = event.target.closest('.product-card__add');
    if (button) add(button.dataset.productId);
  });

  // +, − and Remove inside the drawer, also with one listener.
  el.list.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;

    const { action } = button.dataset;
    const { productId } = button.closest('.cart-item').dataset;

    if (action === 'increase') changeQuantity(productId, 1);
    if (action === 'decrease') changeQuantity(productId, -1);
    if (action === 'remove') remove(productId);

    restoreFocus(action, productId);
  });

  // showModal() opens the dialog as a modal window (see index.html).
  el.openButton.addEventListener('click', () => el.dialog.showModal());
  el.closeButton.addEventListener('click', () => el.dialog.close());

  el.dialog.addEventListener('click', (event) => {
    // 1. A click on the dimmed backdrop arrives as a click on the <dialog>
    //    itself: the panel covers the whole dialog box, so a click that lands
    //    directly on the dialog can only be on the backdrop outside it.
    // 2. The "Browse coffee" link in the empty cart closes the drawer; the
    //    page then scrolls to #catalog as a normal link does.
    if (event.target === el.dialog || event.target.closest('[data-cart-close]')) {
      el.dialog.close();
    }
  });

  // Another tab of the site changed the cart: the "storage" event fires
  // in every OTHER tab, so this one loads the new cart too.
  // key is null when all of LocalStorage was cleared.
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY || event.key === null) {
      cart = loadCart();
      render();
    }
  });

  // New language: the header label, lines and prices are drawn again.
  onLanguageChange(render);

  render();
}
