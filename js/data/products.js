/**
 * Product catalog: the single source of data for the store.
 *
 * Conventions:
 * - origin, process and roast are keys, not display text. Filters compare
 *   keys, and the visible labels come from translations (stage 11).
 * - Text a shopper reads (tasting notes) has an English and a Slovak version.
 * - Each coffee comes in several bag sizes. The first size is the default:
 *   the catalog card shows it, and its "Add" button adds it.
 * - price is in euro cents (1450 = €14.50). Whole numbers avoid floating-point
 *   errors: in JavaScript 0.1 + 0.2 === 0.30000000000000004.
 * - weight is in grams. A 1 kg bag costs less than four 250 g bags.
 *
 * @typedef {Object} Product
 * @property {string} id          Unique, URL-friendly identifier.
 * @property {string} name        Product name (a growing region; not translated).
 * @property {string} origin      Country key, e.g. 'ethiopia'.
 * @property {string} process     'washed' | 'natural' | 'honey' | 'wet-hulled'.
 * @property {string} roast       'light' | 'medium' | 'dark'.
 * @property {{en: string[], sk: string[]}} notes  Tasting notes.
 * @property {Size[]} sizes       Bag sizes, the default first.
 *
 * @typedef {Object} Size
 * @property {number} weight      Bag weight in grams.
 * @property {number} price       Price in euro cents.
 */

/** @type {Product[]} */
export const products = [
  {
    id: 'ethiopia-yirgacheffe',
    name: 'Yirgacheffe',
    origin: 'ethiopia',
    process: 'washed',
    roast: 'light',
    notes: {
      en: ['Jasmine', 'Bergamot', 'Peach'],
      sk: ['Jazmín', 'Bergamot', 'Broskyňa'],
    },
    sizes: [
      { weight: 250, price: 1450 },
      { weight: 1000, price: 4990 },
    ],
  },
  {
    id: 'kenya-nyeri',
    name: 'Nyeri',
    origin: 'kenya',
    process: 'washed',
    roast: 'light',
    notes: {
      en: ['Blackcurrant', 'Grapefruit', 'Hibiscus'],
      sk: ['Čierna ríbezľa', 'Grapefruit', 'Ibištek'],
    },
    sizes: [
      { weight: 250, price: 1690 },
      { weight: 1000, price: 5790 },
    ],
  },
  {
    id: 'rwanda-nyamasheke',
    name: 'Nyamasheke',
    origin: 'rwanda',
    process: 'natural',
    roast: 'light',
    notes: {
      en: ['Strawberry', 'Plum', 'Black tea'],
      sk: ['Jahoda', 'Slivka', 'Čierny čaj'],
    },
    sizes: [
      { weight: 250, price: 1580 },
      { weight: 1000, price: 5390 },
    ],
  },
  {
    id: 'colombia-huila',
    name: 'Huila',
    origin: 'colombia',
    process: 'washed',
    roast: 'medium',
    notes: {
      en: ['Red apple', 'Caramel', 'Cocoa'],
      sk: ['Červené jablko', 'Karamel', 'Kakao'],
    },
    sizes: [
      { weight: 250, price: 1350 },
      { weight: 1000, price: 4590 },
    ],
  },
  {
    id: 'guatemala-antigua',
    name: 'Antigua',
    origin: 'guatemala',
    process: 'washed',
    roast: 'medium',
    notes: {
      en: ['Milk chocolate', 'Almond', 'Orange zest'],
      sk: ['Mliečna čokoláda', 'Mandľa', 'Pomarančová kôra'],
    },
    sizes: [
      { weight: 250, price: 1390 },
      { weight: 1000, price: 4790 },
    ],
  },
  {
    id: 'costa-rica-tarrazu',
    name: 'Tarrazú',
    origin: 'costa-rica',
    process: 'honey',
    roast: 'medium',
    notes: {
      en: ['Honey', 'Apricot', 'Cane sugar'],
      sk: ['Med', 'Marhuľa', 'Trstinový cukor'],
    },
    sizes: [
      { weight: 250, price: 1520 },
      { weight: 1000, price: 5190 },
    ],
  },
  {
    id: 'brazil-cerrado',
    name: 'Cerrado Mineiro',
    origin: 'brazil',
    process: 'natural',
    roast: 'dark',
    notes: {
      en: ['Dark chocolate', 'Hazelnut', 'Brown sugar'],
      sk: ['Horká čokoláda', 'Lieskový orech', 'Hnedý cukor'],
    },
    sizes: [
      { weight: 250, price: 1290 },
      { weight: 1000, price: 4390 },
    ],
  },
  {
    id: 'indonesia-gayo',
    name: 'Gayo',
    origin: 'indonesia',
    process: 'wet-hulled',
    roast: 'dark',
    notes: {
      en: ['Cedar', 'Dark chocolate', 'Clove'],
      sk: ['Céder', 'Horká čokoláda', 'Klinček'],
    },
    sizes: [
      { weight: 250, price: 1320 },
      { weight: 1000, price: 4490 },
    ],
  },
];
