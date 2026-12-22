/**
 * "You may also like" on the product page: coffees close in taste to the
 * one on the page.
 *
 * Roast level shapes the cup the most, process comes second, so each other
 * coffee gets points:
 *   same roast 4, neighbouring roast 2, opposite roast 0;
 *   same process +1.
 * The coffees with the most points are shown, drawn with the same card
 * template as the catalog.
 */
import { createCard } from './catalog.js';

const ROAST_ORDER = ['light', 'medium', 'dark'];
const RELATED_COUNT = 4; // fills one row of the product grid (2 × 2 on phones)

/**
 * @param {import('../data/products.js').Product} product
 * @param {import('../data/products.js').Product[]} products
 * @returns {import('../data/products.js').Product[]}
 */
export function findRelated(product, products, count = RELATED_COUNT) {
  const roastIndex = (item) => ROAST_ORDER.indexOf(item.roast);

  const score = (other) => {
    const roastDistance = Math.abs(roastIndex(other) - roastIndex(product)); // 0, 1 or 2
    return (2 - roastDistance) * 2 + (other.process === product.process ? 1 : 0);
  };

  return products
    .filter((other) => other.id !== product.id)
    // Score each coffee once, then sort by score, highest first. sort() is
    // stable: coffees with equal points keep their order from the catalog.
    .map((other) => ({ other, points: score(other) }))
    .sort((a, b) => b.points - a.points)
    .slice(0, count)
    .map(({ other }) => other);
}

/** Draws the related coffees into #related-grid. */
export function renderRelated(product, products) {
  const grid = document.getElementById('related-grid');
  const template = document.getElementById('product-card-template');
  if (!grid || !template) return;

  const fragment = document.createDocumentFragment();
  for (const other of findRelated(product, products)) {
    fragment.append(createCard(template, other));
  }
  grid.replaceChildren(fragment);
}
