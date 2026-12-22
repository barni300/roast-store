/**
 * Product page, lower part: about the coffee, flavour profile, process
 * and brew recipes.
 *
 * The data keeps numbers (metres, months, grams, seconds); this module
 * turns them into text for the current language with Intl. That is why
 * "1,750–2,200 m" / "1 750 – 2 200 m" or "October" / "október" need no
 * entries in translations.js.
 */
import { t, getLanguage, getLocale } from './i18n.js';
import { brewGuides } from '../data/products.js';

const SCALE_MAX = 5;

/**
 * Intl formatters for one language. Created again after a language change;
 * creating a formatter is cheap compared to drawing the page.
 */
function createFormatters(locale) {
  const unit = (name, display = 'short') =>
    new Intl.NumberFormat(locale, { style: 'unit', unit: name, unitDisplay: display });

  return {
    metres: unit('meter'),
    grams: unit('gram'),
    celsius: unit('celsius'),
    seconds: unit('second', 'narrow'), // "28–32s" instead of "28–32 secs"
    decimal: new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }),
    // "SL28, SL34 and Ruiru 11" / "SL28, SL34 a Ruiru 11"
    list: new Intl.ListFormat(locale, { type: 'conjunction' }),
    // Only the month is asked for, so the year never shows. The time zone
    // is fixed to UTC so the date can't slip into the previous month.
    month: new Intl.DateTimeFormat(locale, { month: 'long', timeZone: 'UTC' }),
  };
}

/** Harvest months, e.g. [10, 1] → "October – January". */
function formatHarvest([first, last], format) {
  // formatRange needs an end that is not before the start: a harvest that
  // goes over the new year ends in the next year.
  const start = new Date(Date.UTC(2000, first - 1, 15));
  const end = new Date(Date.UTC(last < first ? 2001 : 2000, last - 1, 15));
  return format.month.formatRange(start, end);
}

/** Seconds → "2:45". padStart adds the leading zero: 5 → "05". */
function minutes(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

/** Fills one recipe card (V60 or espresso). */
function renderBrewCard(card, recipe, format) {
  const field = (name) => card.querySelector(`[data-field="${name}"]`);
  // The V60 recipe has water poured over, espresso a yield in the cup.
  const amount = recipe.water ?? recipe.yield;
  const [shortest, longest] = recipe.time;

  field('dose').textContent = format.grams.format(recipe.dose);
  field('amount').textContent = format.grams.format(amount);
  field('ratio').textContent = `1:${format.decimal.format(amount / recipe.dose)}`;
  field('grind').textContent = t(`grind.${recipe.grind}`);
  field('temperature').textContent = format.celsius.format(recipe.temperature);
  // A pour-over takes minutes, an espresso shot seconds.
  field('time').textContent = shortest >= 60
    ? `${minutes(shortest)}–${minutes(longest)} min`
    : format.seconds.formatRange(shortest, longest);
}

/**
 * Draws the details of a product inside root (the product <article>).
 * Called again after every language change.
 */
export function renderProductInfo(root, product) {
  const lang = getLanguage();
  const format = createFormatters(getLocale());
  const find = (selector) => root.querySelector(selector);
  const fact = (name) => find(`[data-fact="${name}"]`);

  // ---- About ----
  find('.product__description').textContent = product.description[lang];
  fact('region').textContent = product.region[lang];
  // The spread operator ... turns [1750, 2200] into two arguments.
  fact('altitude').textContent = format.metres.formatRange(...product.altitude);
  fact('varieties').textContent = format.list.format(product.varieties);
  fact('harvest').textContent = formatHarvest(product.harvest, format);

  // ---- Flavour profile ----
  for (const scale of root.querySelectorAll('[data-scale]')) {
    const value = product.profile[scale.dataset.scale];
    // toggle(name, force) adds the class when force is true, removes it
    // when false: bars 0..value-1 are filled.
    [...scale.children].forEach((bar, index) => bar.classList.toggle('is-on', index < value));
    scale.nextElementSibling.textContent = t('product.scale', { value, max: SCALE_MAX });
  }

  // ---- Process ----
  find('.product-process__title').textContent =
    t('product.process', { name: t(`process.${product.process}`) });
  find('.product-process__text').textContent = t(`processInfo.${product.process}`);

  // ---- Brewing: recipes depend on the roast level ----
  const guides = brewGuides[product.roast];
  for (const card of root.querySelectorAll('[data-brew]')) {
    renderBrewCard(card, guides[card.dataset.brew], format);
  }
}
