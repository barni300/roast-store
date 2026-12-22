/**
 * Every text the shopper reads, in English and Slovak.
 *
 * Keys are grouped by where the text appears: 'hero.title', 'cart.total'.
 * {name} in a text is a placeholder: t('toast.added', { name: 'Huila' })
 * puts the coffee name there (see js/modules/i18n.js).
 *
 * Some texts depend on a number and have several forms (plurals):
 * English has two (1 item, 2 items), Slovak has three
 * (1 položka, 2–4 položky, 5+ položiek). The keys one / few / other are
 * the names Intl.PluralRules gives these forms.
 *
 * Product names are not here: they are place names and stay the same.
 * Tasting notes are in products.js, next to the product they describe.
 */
export const translations = {
  en: {
    'meta.title': 'ROAST — Specialty Coffee Store',
    'meta.description': 'ROAST is a specialty coffee store: single-origin beans from around the world, with roast levels, processing methods and tasting notes for every coffee.',

    'skip': 'Skip to content',
    'nav.label': 'Main',
    'nav.menu': 'Menu',
    'nav.shop': 'Shop',
    'nav.newsletter': 'Newsletter',
    'lang.label': 'Language',

    'hero.eyebrow': 'Specialty coffee · Small-batch roasted',
    'hero.title': 'Coffee worth slowing down for',
    'hero.lead': 'Single-origin beans from Ethiopia to Colombia, roasted in small batches and shipped fresh. Every bag tells its story: origin, process and tasting notes.',
    'hero.shop': 'Shop coffee',
    'hero.tips': 'Get brewing tips',
    'hero.imageAlt': 'A latte with heart-shaped latte art in a white cup, surrounded by roasted coffee beans',

    'catalog.title': 'Our coffee',
    'catalog.intro': 'Single origins, each roasted to bring out what makes it different.',

    'filters.label': 'Coffee',
    'filters.search': 'Search',
    'filters.searchPlaceholder': 'Name, origin or flavour',
    'filters.origin': 'Origin',
    'filters.allOrigins': 'All origins',
    'filters.roast': 'Roast',
    'filters.allRoasts': 'All roasts',
    'filters.sort': 'Sort by',
    'filters.featured': 'Featured',
    'filters.priceAsc': 'Price: low to high',
    'filters.priceDesc': 'Price: high to low',
    'filters.clear': 'Clear filters',
    'filters.countAll': { one: '{count} coffee', other: '{count} coffees' },
    'filters.countSome': 'Showing {shown} of {total} coffees',
    'filters.none': 'No coffee matches your search. Try another word or clear the filters.',

    'origin.ethiopia': 'Ethiopia',
    'origin.kenya': 'Kenya',
    'origin.rwanda': 'Rwanda',
    'origin.colombia': 'Colombia',
    'origin.guatemala': 'Guatemala',
    'origin.costa-rica': 'Costa Rica',
    'origin.brazil': 'Brazil',
    'origin.indonesia': 'Indonesia',

    'process.washed': 'Washed',
    'process.natural': 'Natural',
    'process.honey': 'Honey',
    'process.wet-hulled': 'Wet-hulled',

    'roast.light': 'Light roast',
    'roast.medium': 'Medium roast',
    'roast.dark': 'Dark roast',

    'card.add': 'Add',
    'card.addLabel': 'Add {name} to cart',

    'cart.button': { one: 'Cart, {count} item', other: 'Cart, {count} items' },
    'cart.title': 'Your cart',
    'cart.close': 'Close cart',
    'cart.empty': 'Your cart is empty.',
    'cart.browse': 'Browse coffee',
    'cart.total': 'Total',
    'cart.note': 'This is a demo store: checkout and payment are not available.',
    'cart.quantityOf': 'Quantity of {name}',
    'cart.decrease': 'Decrease quantity of {name}',
    'cart.increase': 'Increase quantity of {name}',
    'cart.remove': 'Remove',
    'cart.removeLabel': 'Remove {name}',
    'cart.statusQuantity': '{name}: quantity {count}',
    'cart.statusRemoved': '{name} removed from cart',

    'toast.added': '{name} added to cart',
    'toast.limit': 'You can add up to {max} bags of {name}.',
    'toast.addedMany': '{count} × {name} added to cart',

    'product.breadcrumb': 'Breadcrumb',
    'product.size': 'Bag size',
    'product.quantity': 'Quantity',
    'product.decrease': 'Decrease quantity',
    'product.increase': 'Increase quantity',
    'product.add': 'Add to cart · {price}',
    'product.notFound': 'Coffee not found',
    'product.notFoundText': 'We couldn’t find this coffee. The link may be wrong or out of date.',
    'product.notFoundLink': 'Browse all coffees',

    'newsletter.title': 'Brewing tips, once a month',
    'newsletter.lead': 'Recipes for filter and espresso, and new coffees as soon as they arrive. Nothing else.',
    'newsletter.label': 'Email address',
    'newsletter.placeholder': 'name@example.com',
    'newsletter.submit': 'Subscribe',
    'newsletter.note': 'Demo store: the address is checked only in your browser. It is not sent or saved anywhere.',
    'newsletter.errorEmpty': 'Enter your email address.',
    'newsletter.errorInvalid': 'This doesn’t look like an email address. Example: name@example.com',
    'newsletter.success': 'Thank you! {email} is a valid address. This is a demo, so nothing was sent and no emails will arrive.',

    'footer.about': 'A portfolio project: a demo store, not a real shop. Nothing is sold, sent or saved on a server.',
    'footer.source': 'Source code on GitHub',
    'footer.photo': 'Photo:',
  },

  sk: {
    'meta.title': 'ROAST — Obchod so specialty kávou',
    'meta.description': 'ROAST je obchod so specialty kávou: jednodruhová zrnková káva z celého sveta so stupňom praženia, spôsobom spracovania a chuťovými tónmi pri každej káve.',

    'skip': 'Preskočiť na obsah',
    'nav.label': 'Hlavná',
    'nav.menu': 'Menu',
    'nav.shop': 'Obchod',
    'nav.newsletter': 'Newsletter',
    'lang.label': 'Jazyk',

    'hero.eyebrow': 'Specialty káva · Pražená v malých dávkach',
    'hero.title': 'Káva, pri ktorej sa oplatí spomaliť',
    'hero.lead': 'Jednodruhové kávy od Etiópie po Kolumbiu, pražené v malých dávkach a odosielané čerstvé. Každé balenie rozpráva svoj príbeh: pôvod, spracovanie a chuťové tóny.',
    'hero.shop': 'Kúpiť kávu',
    'hero.tips': 'Tipy na prípravu',
    'hero.imageAlt': 'Latte so srdiečkom z mliečnej peny v bielej šálke, obklopené praženými kávovými zrnami',

    'catalog.title': 'Naša káva',
    'catalog.intro': 'Jednodruhové kávy, každá pražená tak, aby vynikla jej jedinečnosť.',

    'filters.label': 'Káva',
    'filters.search': 'Hľadať',
    'filters.searchPlaceholder': 'Názov, pôvod alebo chuť',
    'filters.origin': 'Pôvod',
    'filters.allOrigins': 'Všetky krajiny',
    'filters.roast': 'Praženie',
    'filters.allRoasts': 'Všetky praženia',
    'filters.sort': 'Zoradiť',
    'filters.featured': 'Odporúčané',
    'filters.priceAsc': 'Cena: od najnižšej',
    'filters.priceDesc': 'Cena: od najvyššej',
    'filters.clear': 'Zrušiť filtre',
    'filters.countAll': { one: '{count} káva', few: '{count} kávy', other: '{count} káv' },
    'filters.countSome': 'Zobrazené: {shown} z {total}',
    'filters.none': 'Vášmu hľadaniu nezodpovedá žiadna káva. Skúste iné slovo alebo zrušte filtre.',

    'origin.ethiopia': 'Etiópia',
    'origin.kenya': 'Keňa',
    'origin.rwanda': 'Rwanda',
    'origin.colombia': 'Kolumbia',
    'origin.guatemala': 'Guatemala',
    'origin.costa-rica': 'Kostarika',
    'origin.brazil': 'Brazília',
    'origin.indonesia': 'Indonézia',

    'process.washed': 'Premývaná',
    'process.natural': 'Naturálna',
    'process.honey': 'Honey',
    'process.wet-hulled': 'Wet-hulled',

    'roast.light': 'Svetlé praženie',
    'roast.medium': 'Stredné praženie',
    'roast.dark': 'Tmavé praženie',

    'card.add': 'Pridať',
    'card.addLabel': 'Pridať {name} do košíka',

    'cart.button': {
      one: 'Košík, {count} položka',
      few: 'Košík, {count} položky',
      other: 'Košík, {count} položiek',
    },
    'cart.title': 'Váš košík',
    'cart.close': 'Zavrieť košík',
    'cart.empty': 'Váš košík je prázdny.',
    'cart.browse': 'Prezrieť kávy',
    'cart.total': 'Spolu',
    'cart.note': 'Toto je ukážkový obchod: objednávka a platba nie sú k dispozícii.',
    'cart.quantityOf': 'Množstvo: {name}',
    'cart.decrease': 'Znížiť množstvo: {name}',
    'cart.increase': 'Zvýšiť množstvo: {name}',
    'cart.remove': 'Odstrániť',
    'cart.removeLabel': 'Odstrániť {name}',
    'cart.statusQuantity': '{name}: množstvo {count}',
    'cart.statusRemoved': 'Odstránené z košíka: {name}',

    'toast.added': 'Pridané do košíka: {name}',
    'toast.limit': 'Z kávy {name} môžete pridať najviac {max} balení.',
    'toast.addedMany': 'Pridané do košíka: {count} × {name}',

    'product.breadcrumb': 'Navigačná cesta',
    'product.size': 'Veľkosť balenia',
    'product.quantity': 'Množstvo',
    'product.decrease': 'Znížiť množstvo',
    'product.increase': 'Zvýšiť množstvo',
    'product.add': 'Pridať do košíka · {price}',
    'product.notFound': 'Káva sa nenašla',
    'product.notFoundText': 'Túto kávu sme nenašli. Odkaz je možno nesprávny alebo zastaraný.',
    'product.notFoundLink': 'Prezrieť všetky kávy',

    'newsletter.title': 'Tipy na prípravu raz za mesiac',
    'newsletter.lead': 'Recepty na filter aj espresso a nové kávy hneď, ako dorazia. Nič viac.',
    'newsletter.label': 'E-mailová adresa',
    'newsletter.placeholder': 'meno@priklad.sk',
    'newsletter.submit': 'Odoberať',
    'newsletter.note': 'Ukážkový obchod: adresa sa kontroluje len vo vašom prehliadači. Nikam sa neodosiela ani neukladá.',
    'newsletter.errorEmpty': 'Zadajte svoju e-mailovú adresu.',
    'newsletter.errorInvalid': 'Toto nevyzerá ako e-mailová adresa. Príklad: meno@priklad.sk',
    'newsletter.success': 'Ďakujeme! Adresa {email} je platná. Ide o ukážku, takže sa nič neodoslalo a žiadne e-maily neprídu.',

    'footer.about': 'Projekt do portfólia: ukážkový obchod, nie skutočný. Nič sa nepredáva, neodosiela ani neukladá na server.',
    'footer.source': 'Zdrojový kód na GitHube',
    'footer.photo': 'Foto:',
  },
};
