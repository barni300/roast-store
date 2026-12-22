/**
 * Entry point of product.html: the same shared modules as the home page
 * (language, menu, cart), plus the product page itself.
 */
import { products } from './data/products.js';
import { initI18n } from './modules/i18n.js';
import { initNavigation } from './modules/navigation.js';
import { initCart } from './modules/cart.js';
import { initProductPage } from './modules/product-details.js';

// First: the language. The modules below call t() as they draw.
initI18n();
initNavigation();
// initCart returns { add }: the product page adds to the cart through it.
const cart = initCart(products);
initProductPage(products, cart);
