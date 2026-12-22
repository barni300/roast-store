/**
 * Entry point: imports the modules and starts them.
 */
import { products } from './data/products.js';
import { initNavigation } from './modules/navigation.js';
import { renderCatalog } from './modules/catalog.js';

initNavigation();
renderCatalog(products);
