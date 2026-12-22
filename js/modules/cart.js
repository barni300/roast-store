/**
 * Cart: adding, changing and removing products, the cart drawer,
 * the count on the header button, and saving everything in LocalStorage.
 *
 * A cart line is one coffee in one bag size: "Nyeri, 250 g" and
 * "Nyeri, 1 kg" are two lines. The cart stores only
 * { id, weight, quantity }. Name and price are always looked up in
 * products.js, so a price change in the data shows up in carts that were
 * saved before it.
 *
 * Works on every page that has the header and the drawer: the catalog
 * adds through its "Add" buttons, the product page through the add()
 * function that initCart() returns.
 */
import { t, formatPrice, formatWeight, onLanguageChange } from './i18n.js';
import { showToast } from './toast.js';

const STORAGE_KEY = 'roast-cart';
// Per line; a sensible limit for a small roastery. Exported: the product
// page's quantity field uses the same limit.
export const MAX_QUANTITY = 10;

/**
 * @param {import('../data/products.js').Product[]} products
 * @returns {{ add: (id: string, weight?: number, quantity?: number) => void }}
 */
export function initCart(products) {
  const el = {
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
  // add() still exists, so the page calling it doesn't break.
  if (Object.values(el).some((element) => !element)) return { add() {} };

  // A Map finds a product by id directly, without searching the whole array.
  const productsById = new Map(products.map((product) => [product.id, product]));

  /** The size object of a product, or undefined if it has no such size. */
  const sizeOf = (product, weight) => product?.sizes.find((size) => size.weight === weight);

  /** How a line is named in messages: "Nyeri (1 kg)". */
  const lineName = (product, weight) => `${product.name} (${formatWeight(weight)})`;

  /** The cart line for a coffee in a size, if it is in the cart. */
  const findLine = (id, weight) => cart.find((line) => line.id === id && line.weight === weight);

  /** @type {{id: string, weight: number, quantity: number}[]} */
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

      const lines = [];
      for (const item of saved) {
        const product = productsById.get(item?.id);
        // Carts saved before bag sizes existed have no weight: they
        // contained the default size, so we read them that way.
        const weight = item?.weight ?? product?.sizes[0].weight;
        const valid = sizeOf(product, weight)
          && Number.isInteger(item.quantity) && item.quantity > 0
          && !lines.some((line) => line.id === item.id && line.weight === weight);
        if (valid) {
          lines.push({ id: item.id, weight, quantity: Math.min(item.quantity, MAX_QUANTITY) });
        }
      }
      return lines;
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
  function createLine({ id, weight, quantity }) {
    const product = productsById.get(id);
    const size = sizeOf(product, weight);
    const fragment = el.template.content.cloneNode(true);
    const find = (selector) => fragment.querySelector(selector);

    const row = find('.cart-item');
    row.dataset.productId = id;
    row.dataset.weight = weight;

    find('.cart-item__swatch').classList.add(`bag--${product.roast}`);
    find('.cart-item__name').textContent = product.name;
    find('.cart-item__meta').textContent = `${formatPrice(size.price)} · ${formatWeight(weight)}`;
    find('.cart-item__total').textContent = formatPrice(size.price * quantity);
    find('.cart-item__count').textContent = quantity;

    // Icon-like buttons need a name that says what they do and to what.
    const name = lineName(product, weight);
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
    const itemCount = cart.reduce((sum, line) => sum + line.quantity, 0);
    const totalCents = cart.reduce(
      (sum, line) => sum + sizeOf(productsById.get(line.id), line.weight).price * line.quantity,
      0,
    );

    el.openButton.setAttribute('aria-label', t('cart.button', { count: itemCount }));
    el.badge.textContent = itemCount;
    el.badge.hidden = itemCount === 0;

    const fragment = document.createDocumentFragment();
    for (const line of cart) {
      fragment.append(createLine(line));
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

  /**
   * Adds bags of one coffee in one size. Without a weight: the default
   * size. A line never goes above MAX_QUANTITY: what doesn't fit is not
   * added, and a toast says so.
   */
  function add(id, weight, quantity = 1) {
    const product = productsById.get(id);
    const bagWeight = weight ?? product?.sizes[0].weight;
    if (!sizeOf(product, bagWeight)) return;

    const name = lineName(product, bagWeight);
    const line = findLine(id, bagWeight);
    const room = MAX_QUANTITY - (line?.quantity ?? 0);
    const added = Math.min(quantity, room);

    if (added > 0) {
      if (line) {
        line.quantity += added;
      } else {
        cart.push({ id, weight: bagWeight, quantity: added });
      }
      commit();
      showToast(added === 1
        ? t('toast.added', { name })
        : t('toast.addedMany', { name, count: added }));
    }

    if (added < quantity) {
      showToast(t('toast.limit', { max: MAX_QUANTITY, name }));
    }
  }

  function changeQuantity(line, step) {
    // Math.min / Math.max keep the number between 1 and MAX_QUANTITY.
    line.quantity = Math.min(MAX_QUANTITY, Math.max(1, line.quantity + step));
    commit();
    el.status.textContent = t('cart.statusQuantity', {
      name: lineName(productsById.get(line.id), line.weight),
      count: line.quantity,
    });
  }

  function remove(line) {
    cart = cart.filter((entry) => entry !== line);
    commit();
    el.status.textContent = t('cart.statusRemoved', {
      name: lineName(productsById.get(line.id), line.weight),
    });
  }

  /**
   * render() replaced the line the user clicked in, and the focused button
   * went with it. Put focus on the same button in the new line; if it is
   * gone or disabled, on the "+" button; if the line is gone, on the title.
   */
  function restoreFocus(action, id, weight) {
    const row = el.list.querySelector(
      `[data-product-id="${CSS.escape(id)}"][data-weight="${weight}"]`,
    );
    const target = row && [
      row.querySelector(`[data-action="${action}"]`),
      row.querySelector('[data-action="increase"]'),
    ].find((button) => button && !button.disabled);

    (target || el.title).focus();
  }

  // ---- Events -----------------------------------------------------------------

  // "Add" buttons in the catalog (only on the home page): one listener on
  // the grid serves every card, including the cards that filters.js draws
  // again later (event delegation). ?. skips this on pages without a grid.
  document.getElementById('product-grid')?.addEventListener('click', (event) => {
    const button = event.target.closest('.product-card__add');
    if (button) add(button.dataset.productId);
  });

  // +, − and Remove inside the drawer, also with one listener.
  el.list.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;

    const row = button.closest('.cart-item');
    const id = row.dataset.productId;
    const weight = Number(row.dataset.weight); // data-* values are strings
    const line = findLine(id, weight);
    if (!line) return;

    const { action } = button.dataset;
    if (action === 'increase') changeQuantity(line, 1);
    if (action === 'decrease') changeQuantity(line, -1);
    if (action === 'remove') remove(line);

    restoreFocus(action, id, weight);
  });

  // showModal() opens the dialog as a modal window (see index.html).
  el.openButton.addEventListener('click', () => el.dialog.showModal());
  el.closeButton.addEventListener('click', () => el.dialog.close());

  el.dialog.addEventListener('click', (event) => {
    // 1. A click on the dimmed backdrop arrives as a click on the <dialog>
    //    itself: the panel covers the whole dialog box, so a click that lands
    //    directly on the dialog can only be on the backdrop outside it.
    // 2. The "Browse coffee" link in the empty cart closes the drawer; the
    //    page then goes to the catalog as a normal link does.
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

  // What other modules may use: the product page adds through this.
  return { add };
}
