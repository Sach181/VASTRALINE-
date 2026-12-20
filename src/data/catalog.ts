import {
  CategoryId,
  DeliveryAddress,
  HighlightLook,
  OrderRecord,
  PaymentSettings,
  Product,
  StoreSection,
  StoreSettings,
} from '../types';

export const FREE_SHIPPING_THRESHOLD = 499;
export const EXPRESS_DELIVERY_FEE = 49;

export interface StoreSectionTileConfig {
  id: StoreSection;
  image: string;
  subCategories: CategoryId[];
  accentBg: string;
}

export const STORE_SECTIONS: StoreSectionTileConfig[] = [
  {
    id: 'clothing',
    image: '/src/assets/images/vastra_oxford_shirt_1797589058967.jpg',
    subCategories: [
      'All',
      'Shirts',
      'T-Shirts',
      'Jeans',
      'Trousers',
      'Ethnic Wear',
      'Party Wear',
      'Under ₹499',
    ],
    accentBg: 'bg-[#EFF6FF]',
  },
  {
    id: 'footwear',
    image: '/src/assets/images/vastra_white_sneakers.jpg',
    subCategories: ['All', 'Shoes', 'Chappal'],
    accentBg: 'bg-[#F0F9FF]',
  },
  {
    id: 'grocery',
    image: '/src/assets/images/vastra_grocery_staples.jpg',
    subCategories: ['All', 'Grocery', 'Fresh', 'Under ₹499'],
    accentBg: 'bg-[#ECFDF5]',
  },
  {
    id: 'other',
    image: '/src/assets/images/vastra_navy_backpack.jpg',
    subCategories: ['All', 'Bags', 'Accessories'],
    accentBg: 'bg-[#EEF2FF]',
  },
];

export const CATEGORIES: { id: CategoryId; label: string }[] = [
  { id: 'All', label: 'All' },
  { id: 'Shirts', label: 'Shirts' },
  { id: 'T-Shirts', label: 'T-Shirts' },
  { id: 'Jeans', label: 'Jeans' },
  { id: 'Trousers', label: 'Trousers' },
  { id: 'Ethnic Wear', label: 'Ethnic Wear' },
  { id: 'Party Wear', label: 'Party Wear' },
  { id: 'Shoes', label: 'Shoes' },
  { id: 'Chappal', label: 'Chappal' },
  { id: 'Grocery', label: 'Grocery' },
  { id: 'Fresh', label: 'Fresh' },
  { id: 'Bags', label: 'Bags' },
  { id: 'Accessories', label: 'Accessories' },
  { id: 'Under ₹499', label: 'Under ₹499' },
];

export const STUDIO_IMAGE_PRESETS: { label: string; url: string }[] = [
  {
    label: 'Oxford Cotton Shirt',
    url: '/src/assets/images/vastra_oxford_shirt_1797589058967.jpg',
  },
  {
    label: 'Linen Blend Shirt',
    url: '/src/assets/images/vastra_linen_shirt_1797589059857.jpg',
  },
  {
    label: 'Navy Cotton T-Shirt',
    url: '/src/assets/images/vastra_cotton_tshirt_1797589059411.jpg',
  },
  {
    label: 'Slim Indigo Jeans',
    url: '/src/assets/images/vastra_indigo_jeans_1797589060753.jpg',
  },
  {
    label: 'Festive Cotton Kurta',
    url: '/src/assets/images/vastra_festive_kurta_1797589059419.jpg',
  },
  {
    label: 'Wedding Bandhgala Look',
    url: '/src/assets/images/vastra_wedding_look_1797589061805.jpg',
  },
];

export const PRODUCTS: Product[] = [
  {
    id: 'oxford-cotton-shirt',
    name: 'Oxford Cotton Shirt',
    price: 899,
    section: 'clothing',
    trending: true,
    category: 'Shirts',
    tags: ['All', 'Shirts'],
    keywords: ['oxford', 'cotton', 'button-down', 'office', 'formal', 'shirt', 'kapde'],
    fabric: '100% Combed Oxford Cotton',
    fit: 'Tailored Regular',
    careInstructions: [
      'Machine wash cold with similar colors',
      'Do not bleach; line dry in shade',
      'Warm iron on reverse side for crisp collar',
    ],
    image: '/src/assets/images/vastra_oxford_shirt_1797589058967.jpg',
    sizes: ['S', 'M', 'L', 'XL'],
    stock: 28,
    active: true,
    description:
      'Crisp button-down collar Oxford shirt woven from breathable two-ply cotton. Steamed and ready to wear out of the bag.',
  },
  {
    id: 'linen-blend-shirt',
    name: 'Linen Blend Shirt',
    price: 1299,
    section: 'clothing',
    trending: true,
    category: 'Shirts',
    tags: ['All', 'Shirts', 'Party Wear'],
    keywords: ['linen', 'cotton', 'oatmeal', 'summer', 'party', 'shirt', 'kapde'],
    fabric: '55% European Linen · 45% Cotton',
    fit: 'Relaxed Tailored',
    careInstructions: [
      'Gentle cold wash or dry clean recommended',
      'Dry flat in shade to keep natural drape',
      'Steam iron while slightly damp',
    ],
    image: '/src/assets/images/vastra_linen_shirt_1797589059857.jpg',
    sizes: ['S', 'M', 'L', 'XL'],
    stock: 19,
    active: true,
    description:
      'Natural oatmeal-sand linen blend with horn-finish buttons and lightweight drape tailored for warm Indian evenings.',
  },
  {
    id: 'everyday-cotton-tshirt',
    name: 'Everyday Cotton T-Shirt',
    price: 399,
    section: 'clothing',
    trending: true,
    category: 'T-Shirts',
    tags: ['All', 'T-Shirts', 'Under ₹499'],
    keywords: ['cotton', 'tshirt', 'tee', 'navy', 'casual', 'daily', 'crew', 'kapde'],
    fabric: '220 GSM Heavyweight Cotton',
    fit: 'Structured Crew',
    careInstructions: [
      'Machine wash cold inside out',
      'Tumble dry low or dry in shade',
      'Do not iron directly on collar rib',
    ],
    image: '/src/assets/images/vastra_cotton_tshirt_1797589059411.jpg',
    sizes: ['S', 'M', 'L', 'XL'],
    stock: 42,
    active: true,
    description:
      'Dense, soft-washed navy crewneck tee that holds its collar shape wash after wash. Ideal daily essential.',
  },
  {
    id: 'slim-fit-indigo-jeans',
    name: 'Slim Fit Indigo Jeans',
    price: 1199,
    section: 'clothing',
    category: 'Jeans',
    tags: ['All', 'Jeans'],
    keywords: ['jeans', 'denim', 'indigo', 'slim', 'stretch', 'casual', 'kapde'],
    fabric: '12.5 oz Comfort Stretch Denim',
    fit: 'Slim Tapered',
    careInstructions: [
      'Wash separately inside out in cold water',
      'Avoid bleach and harsh detergents',
      'Line dry in shade to retain indigo tone',
    ],
    image: '/src/assets/images/vastra_indigo_jeans_1797589060753.jpg',
    sizes: ['S', 'M', 'L', 'XL'],
    stock: 22,
    active: true,
    description:
      'Deep indigo wash with subtle natural whiskering, copper rivets, and 2% elastane for effortless all-day movement.',
  },
  {
    id: 'festive-cotton-kurta',
    name: 'Festive Cotton Kurta',
    price: 1299,
    section: 'clothing',
    trending: true,
    category: 'Ethnic Wear',
    tags: ['All', 'Ethnic Wear', 'Party Wear'],
    keywords: ['kurta', 'cotton', 'ethnic', 'festive', 'wedding', 'ivory', 'traditional', 'kapde'],
    fabric: 'Slub Handloom Cotton',
    fit: 'Straight Classic',
    careInstructions: [
      'Hand wash gently in cold water',
      'Dry in shade away from direct sunlight',
      'Low iron on reverse over embroidery',
    ],
    image: '/src/assets/images/vastra_festive_kurta_1797589059419.jpg',
    sizes: ['S', 'M', 'L', 'XL'],
    stock: 16,
    active: true,
    description:
      'Ivory mandarin-collar kurta detailed with delicate tonal placket embroidery for weddings, poojas, and evening gatherings.',
  },
  {
    id: 'pleated-chino-trousers',
    name: 'Pleated Chino Trousers',
    price: 1099,
    section: 'clothing',
    category: 'Trousers',
    tags: ['All', 'Trousers'],
    keywords: ['trousers', 'chino', 'khaki', 'cotton', 'office', 'formal', 'pant', 'kapde'],
    fabric: 'Twill Stretch Cotton',
    fit: 'Smart Tapered',
    careInstructions: [
      'Machine wash cold on gentle cycle',
      'Hang dry to preserve front pleats',
      'Medium iron along crease line',
    ],
    imageVariant: 'trousers-khaki',
    sizes: ['S', 'M', 'L', 'XL'],
    stock: 15,
    active: true,
    description:
      'Clean-front pleated khaki chinos engineered with crease retention for office days and dinner plans alike.',
  },
  {
    id: 'bandhgala-evening-jacket',
    name: 'Bandhgala Evening Jacket',
    price: 2499,
    section: 'clothing',
    category: 'Party Wear',
    tags: ['All', 'Party Wear', 'Ethnic Wear'],
    keywords: ['bandhgala', 'jacket', 'party', 'wedding', 'navy', 'ethnic', 'jodhpuri', 'kapde'],
    fabric: 'Structured Wool-Viscose Blend',
    fit: 'Sharp Tailored',
    careInstructions: [
      'Dry clean only',
      'Store on a broad padded hanger',
      'Light steam to remove creases',
    ],
    image: '/src/assets/images/vastra_wedding_look_1797589061805.jpg',
    sizes: ['S', 'M', 'L', 'XL'],
    stock: 8,
    active: true,
    description:
      'Midnight navy Jodhpuri bandhgala finished with antique brass buttons and subtle collar zari detailing.',
  },
  {
    id: 'mandarin-short-kurta',
    name: 'Mandarin Short Kurta',
    price: 479,
    section: 'clothing',
    category: 'Ethnic Wear',
    tags: ['All', 'Ethnic Wear', 'Under ₹499'],
    keywords: ['kurta', 'cotton', 'short', 'mandarin', 'sage', 'casual', 'ethnic', 'kapde'],
    fabric: 'Breathable Cambric Cotton',
    fit: 'Easy Straight',
    careInstructions: [
      'Machine wash cold with mild detergent',
      'Dry in shade to protect sage dye',
      'Medium iron on reverse side',
    ],
    imageVariant: 'kurta-sage',
    sizes: ['S', 'M', 'L', 'XL'],
    stock: 30,
    active: true,
    description:
      'Light sage short kurta built for effortless pairing with indigo jeans or chinos all day.',
  },
  // --- Footwear (Chappal aur Jute) ---
  {
    id: 'white-leather-sneakers',
    name: 'Classic White Sneakers',
    price: 1499,
    section: 'footwear',
    trending: true,
    category: 'Shoes',
    tags: ['All', 'Shoes'],
    keywords: ['shoes', 'sneakers', 'white', 'jute', 'footwear', 'casual', 'leather'],
    fabric: 'Supple Faux Leather · Cushioned Sole',
    fit: 'UK Regular Fit',
    careInstructions: [
      'Wipe gently with a clean damp cloth',
      'Keep away from heavy rain and heat',
      'Air dry in shade after wear',
    ],
    image: '/src/assets/images/vastra_white_sneakers.jpg',
    sizes: ['S', 'M', 'L', 'XL'],
    stock: 24,
    active: true,
    description:
      'Minimalist low-top white sneakers with soft padded collar and flexible rubber sole for effortless everyday wear.',
  },
  {
    id: 'kolhapuri-leather-chappal',
    name: 'Handcrafted Kolhapuri Chappal',
    price: 699,
    section: 'footwear',
    trending: true,
    category: 'Chappal',
    tags: ['All', 'Chappal'],
    keywords: ['chappal', 'sandal', 'kolhapuri', 'tan', 'leather', 'ethnic', 'footwear'],
    fabric: 'Braided Tan Leather · Flat Grip Sole',
    fit: 'Comfortable Wide Fit',
    careInstructions: [
      'Clean with a dry soft brush or cloth',
      'Avoid soaking in water',
      'Store in a cool dry bag',
    ],
    image: '/src/assets/images/vastra_leather_chappal.jpg',
    sizes: ['S', 'M', 'L', 'XL'],
    stock: 32,
    active: true,
    description:
      'Traditional tan braided leather chappal built with a cushioned footbed that pairs seamlessly with kurtas and jeans.',
  },
  {
    id: 'black-penny-loafers',
    name: 'Black Leather Penny Loafers',
    price: 1899,
    section: 'footwear',
    category: 'Shoes',
    tags: ['All', 'Shoes'],
    keywords: ['loafers', 'formal', 'black', 'shoes', 'jute', 'office', 'footwear'],
    fabric: 'Full-Grain Smooth Leather',
    fit: 'Slip-On Tailored Fit',
    careInstructions: [
      'Polish with neutral or black leather cream',
      'Use shoe trees to keep crisp shape',
      'Store inside dust pouch',
    ],
    image: '/src/assets/images/vastra_black_loafers.jpg',
    sizes: ['S', 'M', 'L', 'XL'],
    stock: 14,
    active: true,
    description:
      'Sharp black penny loafers crafted for office meetings, dinner plans, and festive occasions.',
  },
  // --- Grocery ---
  {
    id: 'kitchen-staples-combo',
    name: 'Basmati Rice & Olive Oil Pack',
    price: 449,
    section: 'grocery',
    trending: true,
    category: 'Grocery',
    tags: ['All', 'Grocery', 'Under ₹499'],
    keywords: ['grocery', 'rice', 'basmati', 'olive oil', 'almonds', 'staples', 'ration', 'kitchen'],
    fabric: 'Sealed Fresh Pantry Pack',
    fit: 'Daily Kitchen Combo',
    careInstructions: [
      'Store rice jar in a cool, dry place',
      'Keep olive oil tightly capped away from light',
      'Reseal almond pouch after opening',
    ],
    image: '/src/assets/images/vastra_grocery_staples.jpg',
    sizes: ['S', 'M', 'L'],
    stock: 40,
    active: true,
    description:
      'Everyday pantry combo featuring aged basmati rice, extra virgin olive oil, and raw crunchy almonds.',
  },
  {
    id: 'darjeeling-tea-coffee-set',
    name: 'Darjeeling Tea, Coffee & Honey',
    price: 399,
    section: 'grocery',
    trending: true,
    category: 'Grocery',
    tags: ['All', 'Grocery', 'Under ₹499'],
    keywords: ['tea', 'coffee', 'honey', 'grocery', 'breakfast', 'chai', 'morning'],
    fabric: 'Freshly Roasted & Packed',
    fit: 'Morning Trio Pack',
    careInstructions: [
      'Keep tea tin sealed to retain aroma',
      'Store coffee pouch in airtight container',
      'Keep honey at room temperature',
    ],
    image: '/src/assets/images/vastra_coffee_tea_box.jpg',
    sizes: ['S', 'M', 'L'],
    stock: 36,
    active: true,
    description:
      'Whole-leaf Darjeeling tea tin paired with roasted Arabica coffee beans and pure golden honey.',
  },
  {
    id: 'fresh-seasonal-fruit-bowl',
    name: 'Fresh Apple, Orange & Grapes',
    price: 299,
    section: 'grocery',
    trending: true,
    category: 'Fresh',
    tags: ['All', 'Fresh', 'Grocery', 'Under ₹499'],
    keywords: ['fruit', 'apple', 'orange', 'grapes', 'fresh', 'grocery', 'healthy'],
    fabric: 'Handpicked Farm Fresh',
    fit: 'Chilled Daily Pack',
    careInstructions: [
      'Rinse well under cool water before eating',
      'Refrigerate grapes for crisp freshness',
      'Consume within 4-5 days',
    ],
    image: '/src/assets/images/vastra_fresh_fruits.jpg',
    sizes: ['S', 'M', 'L'],
    stock: 28,
    active: true,
    description:
      'Handpicked crisp red apples, juicy oranges, and sweet seedless green grapes delivered fresh.',
  },
  // --- Other Items (Aur Samaan) ---
  {
    id: 'navy-commuter-backpack',
    name: 'Navy Water-Resistant Backpack',
    price: 1299,
    section: 'other',
    trending: true,
    category: 'Bags',
    tags: ['All', 'Bags'],
    keywords: ['backpack', 'bag', 'laptop', 'navy', 'travel', 'office', 'other', 'samaan'],
    fabric: 'Water-Resistant Ballistic Nylon',
    fit: '22L · Fits 15.6" Laptop',
    careInstructions: [
      'Spot clean with mild soap and damp cloth',
      'Do not machine wash or bleach',
      'Air dry completely before storing',
    ],
    image: '/src/assets/images/vastra_navy_backpack.jpg',
    sizes: ['M'],
    stock: 20,
    active: true,
    description:
      'Sleek matte navy commuter backpack with padded laptop compartment, quick-access pocket, and ergonomic straps.',
  },
  {
    id: 'blue-bottle-leather-wallet',
    name: 'Steel Bottle & Leather Wallet',
    price: 599,
    section: 'other',
    trending: true,
    category: 'Accessories',
    tags: ['All', 'Accessories'],
    keywords: ['bottle', 'steel', 'wallet', 'leather', 'gift', 'combo', 'accessories', 'samaan'],
    fabric: '304 Stainless Steel · Tan Leather',
    fit: '750 ml + Bi-Fold Wallet',
    careInstructions: [
      'Hand wash bottle with warm soapy water',
      'Keep leather wallet dry and away from perfume',
      'Avoid abrasive scrubbers on matte coat',
    ],
    image: '/src/assets/images/vastra_steel_bottle.jpg',
    sizes: ['M'],
    stock: 26,
    active: true,
    description:
      'Matte royal blue vacuum-insulated bottle paired with a compact tan leather bi-fold wallet for everyday carry.',
  },
  {
    id: 'navy-watch-aviator-set',
    name: 'Classic Watch & Sunglasses',
    price: 999,
    section: 'other',
    category: 'Accessories',
    tags: ['All', 'Accessories'],
    keywords: ['watch', 'sunglasses', 'aviator', 'accessories', 'gift', 'samaan'],
    fabric: 'Stainless Case · UV400 Lenses',
    fit: 'Universal Everyday Fit',
    careInstructions: [
      'Wipe watch glass & lenses with microfiber cloth',
      'Keep watch away from magnetic devices',
      'Store sunglasses inside hard case',
    ],
    image: '/src/assets/images/vastra_watch_sunglasses.jpg',
    sizes: ['M'],
    stock: 18,
    active: true,
    description:
      'Navy sunray-dial analog wristwatch with stitched leather strap teamed with matte black UV400 aviator sunglasses.',
  },
];

export const WEEKLY_HIGHLIGHTS: HighlightLook[] = [
  {
    id: 'office-wear',
    title: 'Office Wear',
    startingPrice: 299,
    filterCategory: 'Shirts',
    image: '/src/assets/images/vastra_oxford_shirt_1797589058967.jpg',
    imagePosition: 'object-top',
  },
  {
    id: 'weekend-casual',
    title: 'Weekend Casual',
    startingPrice: 399,
    filterCategory: 'T-Shirts',
    image: '/src/assets/images/vastra_cotton_tshirt_1797589059411.jpg',
    secondaryImage: '/src/assets/images/vastra_indigo_jeans_1797589060753.jpg',
  },
  {
    id: 'wedding-season',
    title: 'Wedding Season',
    startingPrice: 999,
    filterCategory: 'Party Wear',
    image: '/src/assets/images/vastra_wedding_look_1797589061805.jpg',
    imagePosition: 'object-top',
  },
  {
    id: 'festive-kurta',
    title: 'Festive Kurta',
    startingPrice: 499,
    filterCategory: 'Ethnic Wear',
    image: '/src/assets/images/vastra_festive_kurta_1797589059419.jpg',
    imagePosition: 'object-top',
  },
];

export const DELIVERY_ADDRESSES: DeliveryAddress[] = [
  {
    id: 'indiranagar',
    label: 'Home',
    area: 'Indiranagar',
    fullAddress: '100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru',
    pincode: '560038',
    etaMins: 28,
  },
  {
    id: 'koramangala',
    label: 'Work',
    area: 'Koramangala',
    fullAddress: '4th Block, Near Sony World Signal, Koramangala, Bengaluru',
    pincode: '560034',
    etaMins: 24,
  },
  {
    id: 'hsr',
    label: 'Studio',
    area: 'HSR Layout',
    fullAddress: '27th Main Road, Sector 1, HSR Layout, Bengaluru',
    pincode: '560102',
    etaMins: 30,
  },
  {
    id: 'bandra',
    label: 'Flat',
    area: 'Bandra West',
    fullAddress: 'Pali Hill, Zig Zag Road, Bandra West, Mumbai',
    pincode: '400050',
    etaMins: 27,
  },
];

export const RIDERS = [
  'Vikram Singh',
  'Amit Patel',
  'Rohan Verma',
  'Karan Nair',
  'Suresh Yadav',
];

export function formatOrderTimestamp(date = new Date()): {
  dateLabel: string;
  orderDate: string;
  orderTime: string;
  orderTimestamp: number;
} {
  const orderDate = date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const orderTime = date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  return {
    dateLabel: `${orderDate} · ${orderTime}`,
    orderDate,
    orderTime,
    orderTimestamp: date.getTime(),
  };
}

function makePastTimestamp(daysAgo: number, hour: number, minute: number) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return formatOrderTimestamp(d);
}

const ts2d = makePastTimestamp(2, 19, 40);
const ts5d = makePastTimestamp(5, 13, 15);
const ts9d = makePastTimestamp(9, 17, 25);
const ts15d = makePastTimestamp(15, 11, 10);
const ts21d = makePastTimestamp(21, 20, 5);
const ts27d = makePastTimestamp(27, 15, 50);

export function generateNumericOrderId(existingIds?: Set<string>): string {
  for (let i = 0; i < 20; i++) {
    const candidate = String(Math.floor(100000 + Math.random() * 900000));
    if (!existingIds || !existingIds.has(candidate)) {
      return candidate;
    }
  }
  return String(Date.now()).slice(-8);
}

export function normalizeNumericOrderId(rawId: string, fallbackIndex = 0): string {
  const digits = (rawId || '').replace(/\D/g, '');
  if (digits.length >= 4) return digits;
  return String(480000 + fallbackIndex + 1);
}

function addMinutesIso(baseMs: number, mins: number): string {
  return new Date(baseMs + mins * 60_000).toISOString();
}

export const INITIAL_ORDERS: OrderRecord[] = [
  {
    id: '482101',
    dateLabel: ts2d.dateLabel,
    orderDate: ts2d.orderDate,
    orderTime: ts2d.orderTime,
    orderTimestamp: ts2d.orderTimestamp,
    order_placed_at: new Date(ts2d.orderTimestamp).toISOString(),
    delivered_at: addMinutesIso(ts2d.orderTimestamp, 27),
    isExpressEligible: true,
    deliveryOption: 'express_30',
    riderName: 'Vikram Singh',
    customerName: 'Aarav Sharma',
    phone: '9845021490',
    pincode: '110091',
    addressLabel: 'Home · Mayur Vihar Ph-1',
    items: [
      { productId: 'oxford-cotton-shirt', name: 'Oxford Cotton Shirt', size: 'M', quantity: 1, price: 899 },
      { productId: 'everyday-cotton-tshirt', name: 'Everyday Cotton T-Shirt', size: 'M', quantity: 2, price: 399 },
    ],
    itemsCount: 3,
    subtotal: 1697,
    discount: 0,
    shipping: 0,
    gst: 85,
    codFee: 0,
    total: 1782,
    paymentMethod: 'upi',
    paymentStatus: 'Paid',
    status: 'Delivered',
    etaMins: 27,
  },
  {
    id: '480902',
    dateLabel: ts5d.dateLabel,
    orderDate: ts5d.orderDate,
    orderTime: ts5d.orderTime,
    orderTimestamp: ts5d.orderTimestamp,
    order_placed_at: new Date(ts5d.orderTimestamp).toISOString(),
    isExpressEligible: false,
    deliveryOption: 'normal',
    riderName: 'Amit Patel',
    customerName: 'Rohan Mehta',
    phone: '9880112233',
    pincode: '560034',
    addressLabel: 'Work · Koramangala',
    items: [
      { productId: 'festive-cotton-kurta', name: 'Festive Cotton Kurta', size: 'L', quantity: 1, price: 1299 },
    ],
    itemsCount: 1,
    subtotal: 1299,
    discount: 130,
    shipping: 0,
    gst: 58,
    codFee: 50,
    total: 1277,
    paymentMethod: 'cod',
    paymentStatus: 'COD Pending',
    status: 'Confirmed',
    etaMins: 1440,
  },
  {
    id: '478403',
    dateLabel: ts9d.dateLabel,
    orderDate: ts9d.orderDate,
    orderTime: ts9d.orderTime,
    orderTimestamp: ts9d.orderTimestamp,
    order_placed_at: new Date(ts9d.orderTimestamp).toISOString(),
    delivered_at: addMinutesIso(ts9d.orderTimestamp, 24),
    isExpressEligible: true,
    deliveryOption: 'express_30',
    riderName: 'Rohan Verma',
    customerName: 'Priya Nair',
    phone: '9900114455',
    pincode: '110092',
    addressLabel: 'Studio · Patparganj',
    items: [
      { productId: 'linen-blend-shirt', name: 'Linen Blend Shirt', size: 'M', quantity: 1, price: 1299 },
      { productId: 'pleated-chino-trousers', name: 'Pleated Chino Trousers', size: 'M', quantity: 1, price: 1099 },
    ],
    itemsCount: 2,
    subtotal: 2398,
    discount: 240,
    shipping: 0,
    gst: 108,
    codFee: 0,
    total: 2266,
    paymentMethod: 'card',
    paymentStatus: 'Paid',
    status: 'Delivered',
    etaMins: 24,
  },
  {
    id: '475204',
    dateLabel: ts15d.dateLabel,
    orderDate: ts15d.orderDate,
    orderTime: ts15d.orderTime,
    orderTimestamp: ts15d.orderTimestamp,
    order_placed_at: new Date(ts15d.orderTimestamp).toISOString(),
    delivered_at: addMinutesIso(ts15d.orderTimestamp, 1440),
    isExpressEligible: false,
    deliveryOption: 'normal',
    riderName: 'Karan Nair',
    customerName: 'Siddharth Rao',
    phone: '9741234560',
    pincode: '560038',
    addressLabel: 'Home · Indiranagar',
    items: [
      { productId: 'slim-fit-indigo-jeans', name: 'Slim Fit Indigo Jeans', size: 'L', quantity: 1, price: 1199 },
    ],
    itemsCount: 1,
    subtotal: 1199,
    discount: 0,
    shipping: 0,
    gst: 60,
    codFee: 0,
    total: 1259,
    paymentMethod: 'upi',
    paymentStatus: 'Paid',
    status: 'Delivered',
    etaMins: 1440,
  },
  {
    id: '471905',
    dateLabel: ts21d.dateLabel,
    orderDate: ts21d.orderDate,
    orderTime: ts21d.orderTime,
    orderTimestamp: ts21d.orderTimestamp,
    order_placed_at: new Date(ts21d.orderTimestamp).toISOString(),
    delivered_at: addMinutesIso(ts21d.orderTimestamp, 1440),
    isExpressEligible: false,
    deliveryOption: 'normal',
    riderName: 'Suresh Yadav',
    customerName: 'Kabir Malhotra',
    phone: '9820456789',
    pincode: '400050',
    addressLabel: 'Flat · Bandra West',
    items: [
      { productId: 'bandhgala-evening-jacket', name: 'Bandhgala Evening Jacket', size: 'L', quantity: 1, price: 2499 },
      { productId: 'mandarin-short-kurta', name: 'Mandarin Short Kurta', size: 'L', quantity: 1, price: 479 },
    ],
    itemsCount: 2,
    subtotal: 2978,
    discount: 0,
    shipping: 0,
    gst: 149,
    codFee: 0,
    total: 3127,
    paymentMethod: 'netbanking',
    paymentStatus: 'Paid',
    status: 'Delivered',
    etaMins: 1440,
  },
  {
    id: '468806',
    dateLabel: ts27d.dateLabel,
    orderDate: ts27d.orderDate,
    orderTime: ts27d.orderTime,
    orderTimestamp: ts27d.orderTimestamp,
    order_placed_at: new Date(ts27d.orderTimestamp).toISOString(),
    delivered_at: addMinutesIso(ts27d.orderTimestamp, 29),
    isExpressEligible: true,
    deliveryOption: 'express_30',
    riderName: 'Vikram Singh',
    customerName: 'Aarav Sharma',
    phone: '9845021490',
    pincode: '110091',
    addressLabel: 'Home · Mayur Vihar Ph-1',
    items: [
      { productId: 'mandarin-short-kurta', name: 'Mandarin Short Kurta', size: 'M', quantity: 1, price: 479 },
    ],
    itemsCount: 1,
    subtotal: 479,
    discount: 0,
    shipping: 49,
    gst: 24,
    codFee: 50,
    total: 602,
    paymentMethod: 'cod',
    paymentStatus: 'COD Pending',
    status: 'Delivered',
    etaMins: 29,
  },
];

export const DEFAULT_PAYMENT_SETTINGS: PaymentSettings = {
  enabledMethods: {
    upi: true,
    card: true,
    netbanking: true,
    cod: true,
  },
  codCharge: 50,
  gatewayProvider: 'razorpay',
};

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  freeShippingThreshold: 499,
  shippingCharge: 49,
  gstPercent: 5,
  coupons: [
    { code: 'VASTRA10', discountPercent: 10 },
    { code: 'EXPRESS15', discountPercent: 15 },
  ],
};

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}
