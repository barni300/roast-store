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
 * - Numbers that are shown as text (altitude, months, brew recipes) are
 *   stored as numbers. Intl formats them for each language, so
 *   "1,750–2,200 m" / "1 750 – 2 200 m" and "October" / "október" need no
 *   translations.
 * - Origin facts describe the region in general: no farm or person is named,
 *   because this is a demo store and those would be made up.
 *
 * @typedef {Object} Product
 * @property {string} id          Unique, URL-friendly identifier.
 * @property {string} name        Product name (a growing region; not translated).
 * @property {string} origin      Country key, e.g. 'ethiopia'.
 * @property {string} process     'washed' | 'natural' | 'honey' | 'wet-hulled'.
 * @property {string} roast       'light' | 'medium' | 'dark'.
 * @property {{en: string[], sk: string[]}} notes  Tasting notes.
 * @property {{en: string, sk: string}} description  A few sentences about the coffee.
 * @property {{en: string, sk: string}} region       Growing area.
 * @property {number[]} altitude  [lowest, highest] in metres above sea level.
 * @property {string[]} varieties Coffee plant varieties (names, not translated).
 * @property {number[]} harvest   [first, last] month, 1–12; may cross the new year.
 * @property {{acidity: number, body: number, sweetness: number}} profile  1–5 each.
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
    description: {
      en: 'Coffee from the hills of Gedeo, where small family plots grow coffee in the shade of enset and other trees. Ripe cherries go to local washing stations, and the result is a classic Ethiopian cup: clean, floral and delicate.',
      sk: 'Káva z kopcov zóny Gedeo, kde malé rodinné políčka pestujú kávu v tieni ensete a ďalších stromov. Zrelé plody putujú do miestnych premývacích staníc a výsledkom je klasická etiópska šálka: čistá, kvetinová a jemná.',
    },
    region: { en: 'Gedeo Zone, southern Ethiopia', sk: 'Zóna Gedeo, južná Etiópia' },
    altitude: [1750, 2200],
    varieties: ['Heirloom'],
    harvest: [10, 1],
    profile: { acidity: 4, body: 2, sweetness: 4 },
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
    description: {
      en: 'Grown on the volcanic soils between Mount Kenya and the Aberdare Range, mostly by smallholders organised in cooperatives. Careful washing and grading, typical of Kenya, give this coffee its bright, juicy acidity.',
      sk: 'Pestuje sa na sopečných pôdach medzi Mount Kenya a pohorím Aberdare, prevažne malopestovateľmi združenými v družstvách. Starostlivé premývanie a triedenie typické pre Keňu jej dávajú jasnú, šťavnatú kyslosť.',
    },
    region: { en: 'Nyeri County, central Kenya', sk: 'Okres Nyeri, stredná Keňa' },
    altitude: [1600, 1900],
    varieties: ['SL28', 'SL34', 'Ruiru 11', 'Batian'],
    harvest: [10, 12],
    profile: { acidity: 5, body: 3, sweetness: 3 },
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
    description: {
      en: 'Hills above Lake Kivu, where the humidity of the lake and cool nights slow down ripening. As a natural, the cherries dry whole on raised beds, adding ripe red fruit to the tea-like elegance typical of Rwanda.',
      sk: 'Kopce nad jazerom Kivu, kde vlhkosť jazera a chladné noci spomaľujú dozrievanie. Pri naturálnej úprave plody schnú celé na vyvýšených lôžkach a k čajovej elegancii typickej pre Rwandu pridávajú tóny zrelého červeného ovocia.',
    },
    region: { en: 'Western Province, shores of Lake Kivu', sk: 'Západná provincia, pobrežie jazera Kivu' },
    altitude: [1600, 2000],
    varieties: ['Red Bourbon'],
    harvest: [3, 7],
    profile: { acidity: 4, body: 3, sweetness: 4 },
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
    description: {
      en: 'Steep Andean slopes in southern Colombia, where small farms pick, ferment and dry their own coffee. Huila is known for a balanced cup that pairs fruit with caramel sweetness.',
      sk: 'Strmé svahy Ánd na juhu Kolumbie, kde malé farmy samy zbierajú, fermentujú a sušia svoju kávu. Huila je známa vyváženou šálkou, ktorá spája ovocie so sladkosťou karamelu.',
    },
    region: { en: 'Huila Department, southern Colombia', sk: 'Departement Huila, južná Kolumbia' },
    altitude: [1500, 2000],
    varieties: ['Caturra', 'Castillo', 'Colombia'],
    harvest: [9, 12],
    profile: { acidity: 3, body: 3, sweetness: 4 },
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
    description: {
      en: 'A valley surrounded by three volcanoes: their ash enriches the soil, and dry, sunny days help the cherries ripen evenly. A rounded, chocolatey coffee with a gentle citrus lift.',
      sk: 'Údolie obklopené tromi sopkami: ich popol obohacuje pôdu a suché slnečné dni pomáhajú plodom rovnomerne dozrieť. Plná čokoládová káva s jemným citrusovým osviežením.',
    },
    region: { en: 'Antigua Valley, Sacatepéquez', sk: 'Údolie Antigua, Sacatepéquez' },
    altitude: [1500, 1700],
    varieties: ['Bourbon', 'Caturra', 'Typica'],
    harvest: [12, 3],
    profile: { acidity: 3, body: 4, sweetness: 3 },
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
    description: {
      en: 'High valleys south of San José, one of the best-known coffee regions of Costa Rica. Small local mills helped make honey processing popular: part of the sticky fruit stays on the bean as it dries.',
      sk: 'Vysoko položené údolia južne od San José, jeden z najznámejších kávových regiónov Kostariky. Malé miestne spracovne pomohli rozšíriť honey úpravu: časť lepkavej dužiny zostáva na zrne počas sušenia.',
    },
    region: { en: 'Los Santos, San José Province', sk: 'Los Santos, provincia San José' },
    altitude: [1200, 1900],
    varieties: ['Caturra', 'Catuaí'],
    harvest: [11, 3],
    profile: { acidity: 3, body: 3, sweetness: 5 },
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
    description: {
      en: 'A high savanna plateau with clear dry and rainy seasons, and the first region in Brazil with a protected designation of origin. The dry harvest season lets the cherries dry naturally, giving a nutty, chocolatey cup with low acidity.',
      sk: 'Vysoká savanová náhorná plošina s jasne oddeleným obdobím sucha a dažďov a prvý región v Brazílii s chráneným označením pôvodu. Suché obdobie zberu umožňuje plodom prirodzene vyschnúť, a tak vzniká orieškovo-čokoládová šálka s nízkou kyslosťou.',
    },
    region: { en: 'Minas Gerais, south-eastern Brazil', sk: 'Minas Gerais, juhovýchodná Brazília' },
    altitude: [800, 1300],
    varieties: ['Mundo Novo', 'Catuaí'],
    harvest: [5, 9],
    profile: { acidity: 2, body: 4, sweetness: 3 },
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
    description: {
      en: 'Highlands around Lake Laut Tawar in northern Sumatra, farmed mostly by smallholders. Wet-hulling, the local answer to a humid climate, gives the deep, earthy and spicy character Sumatran coffee is known for.',
      sk: 'Vysočina okolo jazera Laut Tawar na severe Sumatry, kde kávu pestujú prevažne malopestovatelia. Wet-hulling, miestna odpoveď na vlhké podnebie, dáva hlboký, zemitý a korenistý charakter, ktorým je sumatrianska káva známa.',
    },
    region: { en: 'Gayo Highlands, Aceh, Sumatra', sk: 'Vysočina Gayo, Aceh, Sumatra' },
    altitude: [1200, 1600],
    varieties: ['Ateng', 'Tim Tim', 'Typica'],
    harvest: [10, 3],
    profile: { acidity: 1, body: 5, sweetness: 2 },
    sizes: [
      { weight: 250, price: 1320 },
      { weight: 1000, price: 4490 },
    ],
  },
];

/**
 * Brew recipes, a starting point for each roast level: darker roasts
 * dissolve more easily, so they get cooler water and a shorter brew.
 * Weights in grams, temperatures in °C, times in seconds [shortest, longest].
 * grind is a translation key: grind.fine, grind.mediumFine, grind.medium.
 */
export const brewGuides = {
  light: {
    v60: { dose: 15, water: 255, grind: 'mediumFine', temperature: 94, time: [165, 195] },
    espresso: { dose: 18, yield: 45, grind: 'fine', temperature: 94, time: [28, 32] },
  },
  medium: {
    v60: { dose: 15, water: 240, grind: 'mediumFine', temperature: 92, time: [150, 180] },
    espresso: { dose: 18, yield: 38, grind: 'fine', temperature: 93, time: [26, 30] },
  },
  dark: {
    v60: { dose: 16, water: 240, grind: 'medium', temperature: 88, time: [135, 165] },
    espresso: { dose: 18, yield: 32, grind: 'fine', temperature: 90, time: [24, 28] },
  },
};
