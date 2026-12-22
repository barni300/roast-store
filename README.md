# ROAST — Specialty Coffee Store

A small online store for specialty coffee, built with **vanilla HTML, CSS and JavaScript (ES modules)**: no frameworks, no libraries, no build step. English and Slovak.

**Live demo:** https://roast-store-teal.vercel.app/

> A portfolio project. The store is a demo: nothing is sold, and no data leaves the browser.

![ROAST home page: hero with the headline "Coffee worth slowing down for" and a latte photo](docs/screenshot-hero.jpg)

| Catalog with search, filters and sort | Cart drawer on a phone |
| --- | --- |
| ![Catalog: search field, origin, roast and sort selects above a grid of coffee cards](docs/screenshot-catalog.jpg) | ![Cart drawer on a 390 px screen with three coffees, quantity controls and the total](docs/screenshot-mobile-cart.jpg) |

![Product page of Antigua: the coffee bag, tasting notes, bag size options 250 g and 1 kg, quantity and an Add to cart button with the total](docs/screenshot-product.jpg)

## Features

- **Catalog** rendered from a data file: each card shows origin, process, tasting notes, roast level and price. The coffee bags are drawn in pure CSS and scale with the card (container queries).
- **Search, filters and sort:** search by name, origin or flavour (accents ignored, every word must match), filter by origin and roast, sort by price.
- **Product pages:** one page per coffee (`product.html?id=kenya-nyeri`) with bag sizes (250 g / 1 kg), quantity, origin facts (region, altitude, varieties, harvest), a flavour profile, an explanation of the process, V60 and espresso recipes, and four similar coffees.
- **Cart:** add, change quantity, remove; each coffee and bag size is its own line; total in euro; saved in `localStorage` and synced between open tabs. Opens in a side drawer built on the native `<dialog>` element.
- **Toast notifications** for added products.
- **English / Slovak** switch: the whole page changes without a reload, including prices (`€14.50` / `14,50 €`) and Slovak plural forms (1 položka, 2 položky, 5 položiek). The choice is saved; on the first visit the browser's language is used.
- **Newsletter form** with client-side email validation. It says honestly that nothing is sent.
- **Responsive** from 320 px phones to wide desktops.

## Tech stack

- HTML5, CSS3 (custom properties, grid, container queries, `:has()`)
- Modern JavaScript (ES2020+), ES modules
- Browser APIs: `<dialog>`, `<template>`, `localStorage`, `URLSearchParams`, `Intl` (`NumberFormat` with units and ranges, `PluralRules`, `ListFormat`, `DateTimeFormat`)
- Hosting: Vercel, deployed from GitHub (production from `main`, a preview for every pull request)

## Project structure

```
roast-store/
├── index.html              # Home page: hero, catalog, newsletter; card and cart line templates
├── product.html            # One template for every coffee: product.html?id=…
├── favicon.ico, robots.txt, sitemap.xml
├── vercel.json             # Hosting config: long cache for the fonts
├── assets/
│   ├── images/             # Hero photo (WebP, two crops × three sizes), Open Graph image
│   ├── icons/              # SVG favicon, Apple touch icon
│   └── fonts/              # DM Sans and Playfair Display (WOFF2) with their licenses
├── css/                    # Loaded in this order:
│   ├── fonts.css           # @font-face rules for the self-hosted fonts
│   ├── variables.css       # Design tokens: colors, fonts, spacing, motion
│   ├── reset.css           # Consistent browser defaults, reduced motion
│   ├── base.css            # Plain elements: body, headings, links, focus
│   ├── layout.css          # Container, header, product grid
│   ├── components.css      # Blocks (BEM): buttons, cards, filters, cart, newsletter…
│   └── responsive.css      # All media and container queries, mobile-first
├── js/
│   ├── app.js              # Entry point of the home page
│   ├── product-app.js      # Entry point of the product page
│   ├── data/
│   │   ├── products.js     # The 8 coffees (keys, sizes, prices in cents, origin facts, texts in EN/SK) and brew recipes
│   │   └── translations.js # Every text in English and Slovak
│   └── modules/
│       ├── i18n.js         # t(), prices, language switch and its event
│       ├── navigation.js   # Mobile menu
│       ├── catalog.js      # Builds product cards from the template
│       ├── product-details.js # Product page: chosen coffee, size and quantity form, meta tags
│       ├── product-info.js # Origin facts, flavour scales, process, brew recipes
│       ├── related.js      # "You may also like": similar coffees by roast and process
│       ├── filters.js      # Search, filters, sort; redraws the catalog
│       ├── cart.js         # Cart state, drawer, localStorage (shared by both pages)
│       ├── toast.js        # Notifications
│       └── newsletter.js   # Email validation
└── docs/                   # Screenshots for this README
```

## How it works

**Data in one place.** `products.js` is the only source of product data. The page has no hand-written cards: `catalog.js` copies an HTML `<template>` for each product and fills it with `textContent`, so data can never inject HTML. The cart stores only `{ id, weight, quantity }` and looks up names and prices in the data, so a saved cart never shows an outdated price.

**One template, eight pages.** `product.html` is a single file; `product-details.js` reads the coffee's id from the address with `URLSearchParams` and fills the page from `products.js`. An unknown id shows a "not found" message marked `noindex`. A new coffee in the data gets its page, card and related links automatically.

**Numbers, not text.** Altitude, harvest months, grams, temperatures and times are stored as numbers, and `Intl` writes them in the current language: `1,750–2,200 m` / `1 750 – 2 200 m`, `October – January` / `október – január`, `SL28, SL34 and Batian` / `SL28, SL34 a Batian`. No month or unit needs a translation.

**Keys, not text.** Products store keys (`origin: 'ethiopia'`, `roast: 'light'`). Filters compare keys; the words a shopper sees come from `translations.js`. Prices are whole cents (`1450`), which avoids floating-point errors.

**The form is the state.** On every input, `filters.js` reads the form, filters and sorts the full list, and renders the result. Nothing else remembers the filters, so the page can't get out of sync with the form.

**Modules talk through events.** When the language changes, `i18n.js` dispatches a custom `roast:languagechange` event. The catalog, cart and newsletter subscribe and redraw themselves; `i18n.js` doesn't need to know they exist.

**Event delegation.** One click listener on the document serves every "Add" button, in the catalog and in "You may also like", including cards drawn later by the filters. The same goes for the controls inside the cart.

## Performance and privacy

- **No third-party requests.** Fonts are served from the site itself instead of Google Fonts: no extra connections before the text appears, and no visitor's IP address goes to Google.
- **Variable fonts, split by characters.** Each font is one WOFF2 file per character set that holds every weight. `unicode-range` makes the browser download the Central European set (č, ľ, ť, ž…) only when the text needs it: Playfair's only for Slovak headings. The two files every page needs are preloaded.
- **Caching.** `vercel.json` lets browsers keep the fonts for a year (`immutable`). A changed font file must get a new name.
- Responsive hero image in WebP (`<picture>`, two crops × three sizes), no JavaScript framework, nothing to download before the page works.

## Accessibility

- Semantic landmarks and headings (one `h1`, then `h2` per section, `h3` per card), a skip link, `lang` that follows the chosen language.
- Everything works with the keyboard, with a visible focus ring. The cart is a modal `<dialog>`: focus stays inside, Escape closes it, focus returns to the cart button. After a cart line is redrawn, focus goes back to the same button.
- Live regions announce the result count, cart changes, toasts and form errors to screen readers.
- Text contrast is at least 4.5:1 everywhere; the brand's muted and accent colors have darker variants for small text. States are never shown by color alone.
- `prefers-reduced-motion` turns animations off.
- Checked with [axe-core](https://github.com/dequelabs/axe-core): no violations in English or Slovak, with the cart open, with no filter results, with a form error, and on product pages (including "not found").

## SEO and sharing

Unique title and meta description, canonical URL, Open Graph and Twitter card tags with a 1200×630 preview image, favicon in SVG, ICO and Apple touch sizes, `robots.txt` and `sitemap.xml` with the home page and every product page.

Each product page gets its own title, a meta description built from its data and a canonical URL that keeps only the `id` (so tracking parameters don't create duplicates). These are set by JavaScript: Google renders JavaScript and sees them, but link previews in chat apps and social networks read the HTML without running scripts, so a shared product link shows the store's general preview. Per-product previews would need a page per coffee generated on the server or at build time.

The Slovak version is rendered by JavaScript on the same URL, so search engines index the English page. Separate URLs per language (e.g. `/sk/`) would be needed for Slovak search results.

## Running locally

No build step and no dependencies. ES modules don't load from `file://`, so open the project through any local server, for example the built-in server of WebStorm or VS Code Live Server, or:

```bash
npx serve .
# or
python -m http.server 8000
```

## Deployment

The repository is connected to Vercel: every push to `main` deploys to production, and every pull request gets its own preview URL. All paths in the project are relative, so it works on any domain; only the home page's canonical URL, Open Graph tags, `robots.txt` and `sitemap.xml` contain the full production address. Product pages build their canonical URL from the current domain.

## Credits

- Hero photo by [Nathan Dumlao](https://unsplash.com/photos/XOhI_kW_TaM) on [Unsplash](https://unsplash.com) ([Unsplash License](https://unsplash.com/license)).
- Fonts: [DM Sans](https://fonts.google.com/specimen/DM+Sans) and [Playfair Display](https://fonts.google.com/specimen/Playfair+Display), [SIL Open Font License 1.1](assets/fonts/), served from this site.
