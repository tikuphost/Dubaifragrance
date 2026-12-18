import heroSignatureImg from '../assets/images/hero_dubai_signature_1797513955266.jpg';
import oudBurgundyImg from '../assets/images/product_oud_burgundy_1797513957518.jpg';
import blushRoseImg from '../assets/images/product_blush_rose_1797513956192.jpg';
import amberElixirImg from '../assets/images/product_amber_elixir_1797513958844.jpg';
import azureMuskImg from '../assets/images/product_azure_musk_1797513959464.jpg';
import editorialAtelierImg from '../assets/images/editorial_perfume_atelier_1797513960034.jpg';

export interface ProductVariant {
  id: string;
  sku: string;
  sizeLabel: string;
  volumeMl: number;
  regularPrice: number;
  salePrice: number | null;
  stock: number;
}

export interface PerfumeProduct {
  id: string;
  sku: string;
  slug: string;
  name: string;
  brand: string;
  brandSlug: string;
  category: 'for-her' | 'for-him' | 'unisex' | 'travel-sets' | 'oud-attar' | 'bukhoor' | 'air-freshener';
  categoryLabel: string;
  concentration: string;
  shortDescription: string;
  description: string;
  topNotes: string;
  heartNotes: string;
  baseNotes: string;
  ingredients: string;
  regularPrice: number;
  salePrice: number | null;
  stock: number;
  lowStockThreshold: number;
  isBestseller: boolean;
  isNewArrival: boolean;
  isFeatured: boolean;
  rating: number;
  reviewCount: number;
  image: string;
  variants: ProductVariant[];
}

export const HERO_IMAGES = {
  signature: heroSignatureImg,
  atelier: editorialAtelierImg,
};

export const PRODUCT_IMAGES = {
  desertRose: heroSignatureImg,
  oudBurgundy: oudBurgundyImg,
  blushRose: blushRoseImg,
  amberElixir: amberElixirImg,
  azureMusk: azureMuskImg,
  atelier: editorialAtelierImg,
};

export const LUXURY_BRANDS = [
  { name: 'Lattafa', slug: 'lattafa', origin: 'Dubai, UAE' },
  { name: 'Afnan', slug: 'afnan', origin: 'Dubai, UAE' },
  { name: 'Armaf', slug: 'armaf', origin: 'Dubai, UAE' },
  { name: 'Rasasi', slug: 'rasasi', origin: 'Dubai, UAE' },
  { name: 'Ahmed Al Maghribi', slug: 'ahmed-al-maghribi', origin: 'UAE' },
  { name: 'French Avenue', slug: 'french-avenue', origin: 'Dubai, UAE' },
  { name: 'Swiss Arabian', slug: 'swiss-arabian', origin: 'Sharjah, UAE' },
  { name: 'Zimaya', slug: 'zimaya', origin: 'Dubai, UAE' },
  { name: 'Rayhaan', slug: 'rayhaan', origin: 'Dubai, UAE' },
];

export const COLLECTIONS = [
  {
    slug: 'for-him' as const,
    title: "Men's",
    subtitle: 'Smoked Cambodian oud, black cardamom & cedar',
    image: PRODUCT_IMAGES.oudBurgundy,
  },
  {
    slug: 'for-her' as const,
    title: "Women's",
    subtitle: 'Damascus rose, blush peony & cashmere musk',
    image: PRODUCT_IMAGES.blushRose,
  },
  {
    slug: 'unisex' as const,
    title: 'Unisex',
    subtitle: 'Spiced golden resin, Tahara musk & praline',
    image: PRODUCT_IMAGES.azureMusk,
  },
  {
    slug: 'oud-attar' as const,
    title: 'Oud',
    subtitle: 'Royal balsam extraits & alcohol-free Gulf attars',
    image: PRODUCT_IMAGES.amberElixir,
  },
];

export const FRAGRANCE_STORIES = [
  {
    id: 'story-1',
    kicker: 'Layering Ritual',
    title: 'The Art of Wearing Oud & Saffron in Tropical Warmth',
    excerpt:
      'Discover how slow-macerated Arabian extraits anchor effortlessly on warm skin from morning meetings in KLCC to late evening galas.',
    image: PRODUCT_IMAGES.atelier,
    categorySlug: 'oud-attar',
  },
  {
    id: 'story-2',
    kicker: 'House Spotlight',
    title: 'Inside Dubai’s Modern Gourmand & Rose Renaissance',
    excerpt:
      'From Ceylon cinnamon and caramelized date nectar to Taif rosewater—explore the ingredients defining contemporary Emirati perfumery.',
    image: PRODUCT_IMAGES.desertRose,
    categorySlug: 'unisex',
  },
  {
    id: 'story-3',
    kicker: 'Gifting Edit',
    title: 'Sculptural Flacons Curated for Wedding & Festive Hantaran',
    excerpt:
      'Hand-selected blush crystal and gilded burgundy bottles presented with complimentary luxury ribbon wrapping across Malaysia.',
    image: PRODUCT_IMAGES.blushRose,
    categorySlug: 'for-her',
  },
];

export const BRAND_PHILOSOPHY = [
  {
    number: '01',
    title: 'Uncompromising Quality',
    body: 'We curate exclusively high-oil-concentration Eau de Parfum, Extrait de Parfum, and pure perfume oils selected for projection and longevity in Malaysia’s climate.',
  },
  {
    number: '02',
    title: 'Verified Authenticity',
    body: 'Every flacon is sourced through authorized UAE distribution channels with intact factory seals and verifiable batch codes—never decanted or gray-market.',
  },
  {
    number: '03',
    title: 'Modern Arabian Luxury',
    body: 'From museum-grade crystal bottles to velvet-lined presentation and insured nationwide delivery, every touchpoint honors the heritage of Dubai perfumery.',
  },
];

export const MALAYSIA_STATES = [
  'W.P. Kuala Lumpur',
  'Selangor',
  'W.P. Putrajaya',
  'Johor',
  'Pulau Pinang',
  'Perak',
  'Melaka',
  'Negeri Sembilan',
  'Pahang',
  'Kedah',
  'Kelantan',
  'Terengganu',
  'Perlis',
  'Sabah',
  'Sarawak',
  'W.P. Labuan',
];

export const EAST_MALAYSIA_STATES = ['Sabah', 'Sarawak', 'W.P. Labuan'];

export const INITIAL_PRODUCTS: PerfumeProduct[] = [
  {
    id: 'p-1',
    sku: 'DF-LAT-001',
    slug: 'desert-rose-amber-spice',
    name: 'Desert Rose Amber & Spice',
    brand: 'Lattafa',
    brandSlug: 'lattafa',
    category: 'unisex',
    categoryLabel: 'Unisex',
    concentration: 'Eau de Parfum',
    shortDescription: 'Ceylon cinnamon, Damascus rose petals, and warm golden amber resin inspired by Dubai dusk.',
    description:
      'An enveloping Arabian gourmand-floral signature opening with warm cinnamon bark and bright bergamot before blooming into crushed Damascus rose, praline, and caramelized amber resin tailored for effortless projection.',
    topNotes: 'Ceylon Cinnamon, Bergamot, Pink Pepper',
    heartNotes: 'Damascus Rose, Praline, Date Nectar',
    baseNotes: 'Golden Amber, Bourbon Vanilla, Benzoin',
    ingredients: 'Alcohol Denat., Parfum (Fragrance), Aqua (Water), Linalool, Limonene, Coumarin, Cinnamal.',
    regularPrice: 189,
    salePrice: 159,
    stock: 42,
    lowStockThreshold: 5,
    isBestseller: true,
    isNewArrival: true,
    isFeatured: true,
    rating: 4.9,
    reviewCount: 128,
    image: PRODUCT_IMAGES.desertRose,
    variants: [
      { id: 'v-1a', sku: 'DF-LAT-001-100', sizeLabel: '100ml EDP', volumeMl: 100, regularPrice: 189, salePrice: 159, stock: 30 },
      { id: 'v-1b', sku: 'DF-LAT-001-15', sizeLabel: '15ml Travel', volumeMl: 15, regularPrice: 59, salePrice: null, stock: 12 },
    ],
  },
  {
    id: 'p-2',
    sku: 'DF-AAM-002',
    slug: 'al-oudh-al-malaki-royal-balsam',
    name: 'Al Oudh Al Malaki Royal Balsam',
    brand: 'Ahmed Al Maghribi',
    brandSlug: 'ahmed-al-maghribi',
    category: 'for-him',
    categoryLabel: 'For Him',
    concentration: 'Eau de Parfum',
    shortDescription: 'Resinous Cambodian agarwood wrapped in Kashmiri saffron, royal balsam, and dark mahogany.',
    description:
      'A regal interpretation of classical Arabian oud crafted for formal evenings in Malaysia’s tropical climate, balancing smoked agarwood and red saffron with supple leather and labdanum.',
    topNotes: 'Kashmiri Saffron, Black Cardamom, Nutmeg',
    heartNotes: 'Aged Agarwood, Royal Balsam, Incense',
    baseNotes: 'Dark Patchouli, Leather, Labdanum',
    ingredients: 'Alcohol Denat., Parfum (Fragrance), Aqua (Water), Eugenol, Limonene, Alpha-Isomethyl Ionone.',
    regularPrice: 265,
    salePrice: null,
    stock: 18,
    lowStockThreshold: 5,
    isBestseller: true,
    isNewArrival: false,
    isFeatured: true,
    rating: 4.9,
    reviewCount: 94,
    image: PRODUCT_IMAGES.oudBurgundy,
    variants: [
      { id: 'v-2a', sku: 'DF-AAM-002-100', sizeLabel: '100ml EDP', volumeMl: 100, regularPrice: 265, salePrice: null, stock: 14 },
      { id: 'v-2b', sku: 'DF-AAM-002-50', sizeLabel: '50ml EDP', volumeMl: 50, regularPrice: 165, salePrice: null, stock: 4 },
    ],
  },
  {
    id: 'p-3',
    sku: 'DF-ZIM-003',
    slug: 'eliza-blush-rose-crystal',
    name: 'Eliza Blush Rose Crystal',
    brand: 'Zimaya',
    brandSlug: 'zimaya',
    category: 'for-her',
    categoryLabel: 'For Her',
    concentration: 'Eau de Parfum',
    shortDescription: 'Velvety pink peony, Turkish rosewater, lychee mist, and cashmere white musk.',
    description:
      'Romantic yet poised, Eliza opens with sparkling lychee and crisp pear blossom before settling into dewy Turkish rosewater, blush peony, and skin-hugging cashmere musk.',
    topNotes: 'Lychee, Pink Grapefruit, Pear Blossom',
    heartNotes: 'Turkish Rose, Pink Peony, Jasmine Sambac',
    baseNotes: 'Cashmere Musk, White Cedar, Soft Vanilla',
    ingredients: 'Alcohol Denat., Parfum (Fragrance), Aqua (Water), Citronellol, Geraniol, Linalool.',
    regularPrice: 210,
    salePrice: 185,
    stock: 31,
    lowStockThreshold: 5,
    isBestseller: true,
    isNewArrival: true,
    isFeatured: true,
    rating: 4.8,
    reviewCount: 76,
    image: PRODUCT_IMAGES.blushRose,
    variants: [
      { id: 'v-3a', sku: 'DF-ZIM-003-75', sizeLabel: '75ml EDP', volumeMl: 75, regularPrice: 210, salePrice: 185, stock: 31 },
      { id: 'v-3b', sku: 'DF-ZIM-003-15', sizeLabel: '15ml Travel', volumeMl: 15, regularPrice: 65, salePrice: null, stock: 15 },
    ],
  },
  {
    id: 'p-4',
    sku: 'DF-AFN-004',
    slug: 'aurora-nocturne-extrait',
    name: 'Aurora Nocturne Extrait',
    brand: 'Afnan',
    brandSlug: 'afnan',
    category: 'for-him',
    categoryLabel: 'For Him',
    concentration: 'Extrait de Parfum',
    shortDescription: '28% oil concentration smoked ambergris, cardamom pod, roasted tonka, and charred cedar.',
    description:
      'Blended as a pure Extrait de Parfum for enduring evening presence, Aurora contrasts crisp Guatemalan cardamom with smoky ambergris, roasted tonka bean, and dry Atlas cedarwood.',
    topNotes: 'Guatemalan Cardamom, Elemi, Grapefruit Zest',
    heartNotes: 'Smoked Ambergris, Lavender Absolute, Clary Sage',
    baseNotes: 'Roasted Tonka, Vetiver, Charred Cedar',
    ingredients: 'Alcohol Denat., Parfum (Fragrance), Aqua (Water), Coumarin, Limonene, Linalool.',
    regularPrice: 245,
    salePrice: null,
    stock: 4,
    lowStockThreshold: 5,
    isBestseller: true,
    isNewArrival: false,
    isFeatured: true,
    rating: 5.0,
    reviewCount: 62,
    image: PRODUCT_IMAGES.amberElixir,
    variants: [
      { id: 'v-4a', sku: 'DF-AFN-004-50', sizeLabel: '50ml Extrait', volumeMl: 50, regularPrice: 245, salePrice: null, stock: 4 },
      { id: 'v-4b', sku: 'DF-AFN-004-100', sizeLabel: '100ml Extrait', volumeMl: 100, regularPrice: 360, salePrice: 325, stock: 2 },
    ],
  },
  {
    id: 'p-5',
    sku: 'DF-RAS-005',
    slug: 'majestic-musk-arabian-parfum',
    name: 'Majestic Musk Arabian Parfum',
    brand: 'Rasasi',
    brandSlug: 'rasasi',
    category: 'unisex',
    categoryLabel: 'Unisex',
    concentration: 'Eau de Parfum',
    shortDescription: 'Pure white Tahara musk layered with orange blossom, iris butter, and Mysore sandalwood.',
    description:
      'Clean, luminous, and unmistakably refined. Majestic Musk pairs powdery Florentine iris and golden neroli with creamy sandalwood and sheer Arabian musk for effortless daily luxury.',
    topNotes: 'Neroli, White Tea, Calabrian Bergamot',
    heartNotes: 'Iris Butter, Orange Blossom, White Musk',
    baseNotes: 'Mysore Sandalwood, Ambrette Seed, Soft Amber',
    ingredients: 'Alcohol Denat., Parfum (Fragrance), Aqua (Water), Limonene, Citral, Linalool.',
    regularPrice: 229,
    salePrice: 199,
    stock: 26,
    lowStockThreshold: 5,
    isBestseller: false,
    isNewArrival: true,
    isFeatured: true,
    rating: 4.8,
    reviewCount: 53,
    image: PRODUCT_IMAGES.azureMusk,
    variants: [
      { id: 'v-5a', sku: 'DF-RAS-005-100', sizeLabel: '100ml EDP', volumeMl: 100, regularPrice: 229, salePrice: 199, stock: 26 },
    ],
  },
  {
    id: 'p-6',
    sku: 'DF-FRA-006',
    slug: 'velvet-saffron-discovery-coffret',
    name: 'Atelier Dubai Discovery Coffret',
    brand: 'French Avenue',
    brandSlug: 'french-avenue',
    category: 'travel-sets',
    categoryLabel: 'Travel Sets',
    concentration: '4 × 15ml Coffret',
    shortDescription: 'Four signature 15ml Arabian extraits presented in a burgundy velvet travel case.',
    description:
      'Curated for gifting and travel across Malaysia and abroad. Includes 15ml glass atomizers of Desert Rose, Al Oudh Al Malaki, Eliza Blush Rose, and Majestic Musk.',
    topNotes: 'Saffron, Lychee, Cinnamon, Neroli',
    heartNotes: 'Damascus Rose, Aged Oud, Peony, Iris',
    baseNotes: 'Amber Resin, Sandalwood, Tonka, Cashmere Musk',
    ingredients: 'Alcohol Denat., Parfum (Fragrance), Aqua (Water).',
    regularPrice: 195,
    salePrice: 169,
    stock: 15,
    lowStockThreshold: 5,
    isBestseller: false,
    isNewArrival: true,
    isFeatured: true,
    rating: 4.9,
    reviewCount: 41,
    image: PRODUCT_IMAGES.atelier,
    variants: [
      { id: 'v-6a', sku: 'DF-FRA-006-SET', sizeLabel: '4 × 15ml Coffret', volumeMl: 60, regularPrice: 195, salePrice: 169, stock: 15 },
    ],
  },
  {
    id: 'p-7',
    sku: 'DF-ARM-007',
    slug: 'sultan-amber-noir-edp',
    name: 'Sultan Amber Noir',
    brand: 'Armaf',
    brandSlug: 'armaf',
    category: 'for-him',
    categoryLabel: 'For Him',
    concentration: 'Eau de Parfum',
    shortDescription: 'Smoked birch, crisp blackcurrant, dry amberwood, and spiced Madagascar vanilla.',
    description:
      'A bold, enduring signature crafted for boardrooms and black-tie evenings alike, anchored by dark resinous woods and clean citrus vibrancy.',
    topNotes: 'Blackcurrant, Bergamot, Birch Leaf',
    heartNotes: 'Moroccan Jasmine, Pink Pepper, Patchouli',
    baseNotes: 'Ambergris, Oakmoss, Madagascar Vanilla',
    ingredients: 'Alcohol Denat., Parfum (Fragrance), Aqua (Water), Limonene, Linalool.',
    regularPrice: 235,
    salePrice: 215,
    stock: 3,
    lowStockThreshold: 5,
    isBestseller: false,
    isNewArrival: true,
    isFeatured: false,
    rating: 4.7,
    reviewCount: 89,
    image: PRODUCT_IMAGES.amberElixir,
    variants: [
      { id: 'v-7a', sku: 'DF-ARM-007-105', sizeLabel: '105ml EDP', volumeMl: 105, regularPrice: 235, salePrice: 215, stock: 3 },
    ],
  },
  {
    id: 'p-8',
    sku: 'DF-SWA-008',
    slug: 'shaghaf-burgundy-oud-oil',
    name: 'Shaghaf Burgundy Oud Attar',
    brand: 'Swiss Arabian',
    brandSlug: 'swiss-arabian',
    category: 'oud-attar',
    categoryLabel: 'Oud & Attar',
    concentration: 'Pure Perfume Oil',
    shortDescription: 'Alcohol-free concentrated golden oud oil infused with crimson saffron and praline.',
    description:
      'Crafted in the Sharjah heritage tradition, this alcohol-free perfume oil glides smoothly onto pulse points and layers effortlessly beneath any Eau de Parfum.',
    topNotes: 'Crimson Saffron, Clove Bud',
    heartNotes: 'Cambodian Oud, Turkish Rose, Praline',
    baseNotes: 'Warm Vanilla, Amber Resin, Musk',
    ingredients: 'Parfum (Concentrated Fragrance Oil), Benzyl Benzoate, Linalool, Eugenol.',
    regularPrice: 149,
    salePrice: null,
    stock: 22,
    lowStockThreshold: 5,
    isBestseller: true,
    isNewArrival: false,
    isFeatured: false,
    rating: 4.9,
    reviewCount: 112,
    image: PRODUCT_IMAGES.oudBurgundy,
    variants: [
      { id: 'v-8a', sku: 'DF-SWA-008-12', sizeLabel: '12ml Crystal Oil', volumeMl: 12, regularPrice: 149, salePrice: null, stock: 22 },
    ],
  },
  {
    id: 'p-9',
    sku: 'DF-AAM-009',
    slug: 'royal-majlis-oud-bukhoor',
    name: 'Royal Majlis Oud Bukhoor',
    brand: 'Ahmed Al Maghribi',
    brandSlug: 'ahmed-al-maghribi',
    category: 'bukhoor',
    categoryLabel: 'Bukhoor',
    concentration: 'Artisanal Incense Chips',
    shortDescription: 'Agarwood chips soaked in aged rose oil, saffron, and sweet golden amber for home scenting.',
    description:
      'Hand-soaked wood chips prepared in the UAE majlis tradition. Releases a rich, welcoming veil of rose-infused agarwood and warm resin across living spaces and garments.',
    topNotes: 'Taif Rose, Crimson Saffron',
    heartNotes: 'Cambodian Agarwood Chips, Musk',
    baseNotes: 'Sweet Amber, Sandalwood Resin',
    ingredients: 'Natural Agarwood Chips, Essential Perfume Oils, Musk Extract, Rose Oil.',
    regularPrice: 118,
    salePrice: 98,
    stock: 28,
    lowStockThreshold: 5,
    isBestseller: false,
    isNewArrival: true,
    isFeatured: true,
    rating: 4.9,
    reviewCount: 47,
    image: PRODUCT_IMAGES.atelier,
    variants: [
      { id: 'v-9a', sku: 'DF-AAM-009-70G', sizeLabel: '70g Crystal Jar', volumeMl: 70, regularPrice: 118, salePrice: 98, stock: 28 },
    ],
  },
  {
    id: 'p-10',
    sku: 'DF-LAT-010',
    slug: 'khamrah-amber-air-freshener',
    name: 'Khamrah Amber Room & Linen Spray',
    brand: 'Lattafa',
    brandSlug: 'lattafa',
    category: 'air-freshener',
    categoryLabel: 'Air Freshener',
    concentration: '300ml Air Freshener',
    shortDescription: 'Fine-mist Arabian room and fabric spray blending spiced vanilla, date nectar, and warm woods.',
    description:
      'Designed to transform salons, prayer rooms, curtains, and hospitality suites instantaneously with Dubai’s signature amber-gourmand aura.',
    topNotes: 'Cinnamon Bark, Nutmeg, Bergamot',
    heartNotes: 'Date Nectar, Praline, Tuberose',
    baseNotes: 'Roasted Tonka, Vanilla, Amberwood',
    ingredients: 'Aqua, Perfume Fragrance Oil, Non-Staining Fine Mist Solubilizer.',
    regularPrice: 68,
    salePrice: 55,
    stock: 36,
    lowStockThreshold: 6,
    isBestseller: false,
    isNewArrival: true,
    isFeatured: false,
    rating: 4.8,
    reviewCount: 64,
    image: PRODUCT_IMAGES.azureMusk,
    variants: [
      { id: 'v-10a', sku: 'DF-LAT-010-300', sizeLabel: '300ml Mist', volumeMl: 300, regularPrice: 68, salePrice: 55, stock: 36 },
    ],
  },
];

export const CLIENT_REVIEWS = [
  {
    id: 'r-1',
    name: 'Nurul Aisyah Rahman',
    location: 'Bangsar, Kuala Lumpur',
    product: 'Desert Rose Amber & Spice',
    rating: 5,
    quote:
      'Delivered to KL within 24 hours in double-wrapped velvet packaging. The cinnamon-rose drydown lasted through an entire wedding reception in humid weather.',
  },
  {
    id: 'r-2',
    name: 'Daniel Tan Wei Ming',
    location: 'George Town, Penang',
    product: 'Al Oudh Al Malaki Royal Balsam',
    rating: 5,
    quote:
      'Authenticity batch code verified cleanly. Smooth FPX checkout via Billplz and genuine Cambodian oud projection without harshness.',
  },
  {
    id: 'r-3',
    name: 'Farah Nadia Ismail',
    location: 'Kota Kinabalu, Sabah',
    product: 'Eliza Blush Rose Crystal',
    rating: 5,
    quote:
      'Reached Sabah in three working days completely intact. The blush crystal bottle feels heirloom-grade on my vanity and the rose-lychee trail gets compliments daily.',
  },
];

export function formatMYR(amount: number): string {
  return `RM${amount.toFixed(2)}`;
}

export function getEffectivePrice(item: { regularPrice: number; salePrice: number | null }): number {
  return item.salePrice !== null && item.salePrice > 0 ? item.salePrice : item.regularPrice;
}
