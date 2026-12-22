/**
 * Entry point: imports the modules and starts them.
 */
import { products } from './data/products.js';
import { initI18n } from './modules/i18n.js';
import { initNavigation } from './modules/navigation.js';
import { initFilters } from './modules/filters.js';
import { initCart } from './modules/cart.js';
import { initNewsletter } from './modules/newsletter.js';

// First: picks the language and translates index.html. The modules below
// call t() as they draw, so the language must be known before them.
initI18n();
initNavigation();
// Sets up search, filters and sort, then renders the catalog (catalog.js).
initFilters(products);
// Cart drawer, header count and LocalStorage; shows toasts (toast.js).
initCart(products);
// Email check for the newsletter form (in the browser only, nothing is sent).
initNewsletter();
