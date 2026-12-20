import { StoreLang } from '../i18n/storeStrings';

export type ShirtSize = 'S' | 'M' | 'L' | 'XL' | 'XXL';

export interface ShirtSwatch {
  id: string;
  label: string;
  labelEn: string;
  hex: string;
  image: string;
}

export interface ShirtGallerySlide {
  id: string;
  kind: 'image' | 'size-chart';
  image?: string;
  captionIndex: number;
}

export interface ShirtItem {
  id: string;
  name: string;
  nameEn: string;
  shortLine: string;
  shortLineEn: string;
  fabric: string;
  fabricEn: string;
  fit: string;
  fitEn: string;
  mrp: number;
  price: number;
  stockLeft: number;
  rating: number;
  reviewCount: number;
  categories: string[];
  popularity: number;
  isNew?: boolean;
  sizes: ShirtSize[];
  swatches: ShirtSwatch[];
  care: string[];
  careEn: string[];
  note?: string;
  noteEn?: string;
}

export interface CategoryTile {
  id: string;
  labelHi: string;
  labelEn: string;
  image: string;
}

export interface ShirtCartEntry {
  shirtId: string;
  swatchId: string;
  size: ShirtSize;
  quantity: number;
}

export interface PlacedShirtOrderItem {
  shirtId?: string;
  swatchId?: string;
  image?: string;
  inStock?: boolean;
  name: string;
  nameEn?: string;
  colorLabel: string;
  colorLabelEn?: string;
  colorHex: string;
  size: ShirtSize;
  quantity: number;
  price: number;
}

export type DeliveryOptionType = 'express_30' | 'standard';

export interface PlacedShirtOrder {
  orderId: string;
  isoDate?: string;
  placedAt: string;
  placedAtEn?: string;
  status: 'preparing' | 'transit' | 'delivered' | 'cancelled';
  name: string;
  phone: string;
  pincode: string;
  address: string;
  paymentMethod: 'upi' | 'card' | 'cod';
  deliveryOption?: DeliveryOptionType;
  distanceKm?: number;
  couponCode?: string;
  discountAmount?: number;
  items: PlacedShirtOrderItem[];
  subtotal: number;
  shipping: number;
  total: number;
}

export interface StoreProfile {
  name: string;
  phone: string;
}

export interface CustomerReview {
  id: string;
  shirtId?: string;
  name: string;
  nameEn: string;
  partialName?: string;
  partialNameEn?: string;
  city: string;
  cityEn: string;
  date?: string;
  dateEn?: string;
  rating: number;
  photo: string;
  photos?: string[];
  shirtName: string;
  shirtNameEn: string;
  sizeBought: ShirtSize;
  fitText: string;
  fitTextEn: string;
  comment: string;
  commentEn: string;
}

export interface SizeChartRow {
  size: ShirtSize;
  chest: number;
  waist: number;
  length: number;
  shoulder: number;
}

export interface CouponDefinition {
  code: string;
  type: 'percent' | 'flat';
  value: number;
  minOrder: number;
  validDays: number;
  titleHi: string;
  titleEn: string;
  termsHi: string;
  termsEn: string;
}

export const ALL_SIZES: ShirtSize[] = ['S', 'M', 'L', 'XL', 'XXL'];
export const FREE_DELIVERY_MIN = 999;
export const DELIVERY_FEE = 79;
export const MAX_CART_QTY = 10;
export const BUNDLE_MIN_QTY = 2;
export const BUNDLE_DISCOUNT_AMOUNT = 200;
export const REWARD_EARN_RATE = 0.05;
export const DEFAULT_STORE_HOME_PINCODE = '110091';
export const EXPRESS_RADIUS_KM = 3;

export interface PincodeCoordMeta {
  lat: number;
  lng: number;
  areaHi: string;
  areaEn: string;
}

export const PINCODE_COORDINATES: Record<string, PincodeCoordMeta> = {
  '110091': { lat: 28.6089, lng: 77.2945, areaHi: 'मयूर विहार फ़ेज़ 1, दिल्ली', areaEn: 'Mayur Vihar Phase 1, Delhi' },
  '110092': { lat: 28.6285, lng: 77.2935, areaHi: 'प्रीत विहार / पटपड़गंज, दिल्ली', areaEn: 'Preet Vihar / Patparganj, Delhi' },
  '110096': { lat: 28.5982, lng: 77.3168, areaHi: 'वसुंधरा एन्क्लेव, दिल्ली', areaEn: 'Vasundhara Enclave, Delhi' },
  '110095': { lat: 28.6812, lng: 77.3180, areaHi: 'दिलशाद गार्डन, दिल्ली', areaEn: 'Dilshad Garden, Delhi' },
  '110001': { lat: 28.6315, lng: 77.2167, areaHi: 'कनॉट प्लेस, नई दिल्ली', areaEn: 'Connaught Place, New Delhi' },
  '110016': { lat: 28.5494, lng: 77.2001, areaHi: 'हौज़ ख़ास, नई दिल्ली', areaEn: 'Hauz Khas, New Delhi' },
  '201301': { lat: 28.5823, lng: 77.3118, areaHi: 'नोएडा सेक्टर 15', areaEn: 'Noida Sector 15' },
  '560034': { lat: 12.9352, lng: 77.6245, areaHi: 'कोरमंगला, बेंगलुरु', areaEn: 'Koramangala, Bengaluru' },
  '560095': { lat: 12.9344, lng: 77.6305, areaHi: 'कोरमंगला 4थ ब्लॉक, बेंगलुरु', areaEn: 'Koramangala 4th Block, Bengaluru' },
  '560038': { lat: 12.9719, lng: 77.6412, areaHi: 'इंदिरानगर, बेंगलुरु', areaEn: 'Indiranagar, Bengaluru' },
  '560102': { lat: 12.9121, lng: 77.6446, areaHi: 'HSR लेआउट, बेंगलुरु', areaEn: 'HSR Layout, Bengaluru' },
  '400050': { lat: 19.0596, lng: 72.8295, areaHi: 'बांद्रा वेस्ट, मुंबई', areaEn: 'Bandra West, Mumbai' },
  '400051': { lat: 19.0644, lng: 72.8511, areaHi: 'बांद्रा ईस्ट, मुंबई', areaEn: 'Bandra East, Mumbai' },
  '400052': { lat: 19.0706, lng: 72.8336, areaHi: 'खार वेस्ट, मुंबई', areaEn: 'Khar West, Mumbai' },
  '400001': { lat: 18.9388, lng: 72.8354, areaHi: 'फ़ोर्ट, मुंबई', areaEn: 'Fort, Mumbai' },
  '302001': { lat: 26.9124, lng: 75.7873, areaHi: 'एमआई रोड, जयपुर', areaEn: 'MI Road, Jaipur' },
  '411001': { lat: 18.5204, lng: 73.8567, areaHi: 'कैंप, पुणे', areaEn: 'Camp, Pune' },
  '500001': { lat: 17.3850, lng: 78.4867, areaHi: 'अबिड्स, हैदराबाद', areaEn: 'Abids, Hyderabad' },
  '226001': { lat: 26.8467, lng: 80.9462, areaHi: 'हज़रतगंज, लखनऊ', areaEn: 'Hazratganj, Lucknow' },
};

export const COUPON_CATALOG: CouponDefinition[] = [
  {
    code: 'FIRST10',
    type: 'percent',
    value: 10,
    minOrder: 0,
    validDays: 7,
    titleHi: 'पहले ऑर्डर पर 10% छूट',
    titleEn: '10% off your first order',
    termsHi: 'न्यूनतम खरीद: कोई सीमा नहीं · वैधता: 7 दिन',
    termsEn: 'No minimum order · Valid for 7 days',
  },
  {
    code: 'WELCOME10',
    type: 'percent',
    value: 10,
    minOrder: 0,
    validDays: 7,
    titleHi: 'पहले ऑर्डर पर 10% छूट',
    titleEn: '10% off your first order',
    termsHi: 'न्यूनतम खरीद: कोई सीमा नहीं · वैधता: 7 दिन',
    termsEn: 'No minimum order · Valid for 7 days',
  },
  {
    code: 'FLAT100',
    type: 'flat',
    value: 100,
    minOrder: 999,
    validDays: 15,
    titleHi: '₹999 से ऊपर ₹100 छूट',
    titleEn: '₹100 off orders ₹999+',
    termsHi: 'न्यूनतम खरीद: ₹999 · वैधता: 15 दिन',
    termsEn: 'Min. order: ₹999 · Valid for 15 days',
  },
];

export const HERO_BANNER_IMAGE = '/src/assets/images/hero_warm_shirts_1797676077992.jpg';
export const BACK_VIEW_IMAGE = '/src/assets/images/shirt_back_view_1797677725394.jpg';
export const FABRIC_MACRO_IMAGE = '/src/assets/images/shirt_fabric_macro_1797677726448.jpg';
export const MODEL_PORTRAIT_IMAGE = '/src/assets/images/shirt_model_indian_1797677726425.jpg';

export const SIZE_CHART_ROWS: SizeChartRow[] = [
  { size: 'S', chest: 38, waist: 36, length: 27.5, shoulder: 17 },
  { size: 'M', chest: 40, waist: 38, length: 28.5, shoulder: 17.8 },
  { size: 'L', chest: 42, waist: 40, length: 29.2, shoulder: 18.5 },
  { size: 'XL', chest: 44, waist: 42, length: 30, shoulder: 19.3 },
  { size: 'XXL', chest: 46, waist: 44, length: 30.8, shoulder: 20 },
];

export const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-1',
    shirtId: 'olive-twill',
    name: 'रोहित वर्मा',
    nameEn: 'Rohit Verma',
    partialName: 'रोहित व..',
    partialNameEn: 'Rohit V..',
    city: 'लखनऊ',
    cityEn: 'Lucknow',
    date: '14 दिसंबर 2026',
    dateEn: '14 Dec 2026',
    rating: 5,
    photo: '/src/assets/images/review_customer_1_1797677725943.jpg',
    photos: [
      '/src/assets/images/review_customer_1_1797677725943.jpg',
      FABRIC_MACRO_IMAGE,
    ],
    shirtName: 'ऑलिव ट्विल शर्ट',
    shirtNameEn: 'Olive Twill Shirt',
    sizeBought: 'L',
    fitText: 'एकदम सही फ़िट',
    fitTextEn: 'True to size',
    comment: 'कपड़ा वाकई नर्म है और पूरा दिन पहनने में हल्का लगता है। रंग धोने के बाद भी वैसा ही रहा।',
    commentEn: 'Soft twill weave that breathes well all day. Color held up nicely after washing.',
  },
  {
    id: 'rev-2',
    shirtId: 'clay-linen',
    name: 'संदीप कुलकर्णी',
    nameEn: 'Sandeep Kulkarni',
    partialName: 'संदीप कु..',
    partialNameEn: 'Sandeep K..',
    city: 'पुणे',
    cityEn: 'Pune',
    date: '05 दिसंबर 2026',
    dateEn: '05 Dec 2026',
    rating: 5,
    photo: '/src/assets/images/review_customer_2_1797677726394.jpg',
    photos: [
      '/src/assets/images/review_customer_2_1797677726394.jpg',
      BACK_VIEW_IMAGE,
    ],
    shirtName: 'टेराकोटा लिनेन शर्ट',
    shirtNameEn: 'Terracotta Linen Shirt',
    sizeBought: 'M',
    fitText: 'हल्का ढीला, आरामदायक',
    fitTextEn: 'Relaxed & comfy',
    comment: 'गर्मी में लिनेन काफ़ी ठंडा लगता है। कॉलर और बटन की फ़िनिश साफ़-सुथरी है।',
    commentEn: 'Stays cool in afternoon heat. Clean collar stitching and natural wooden buttons.',
  },
  {
    id: 'rev-3',
    shirtId: 'ivory-oxford',
    name: 'अमित जोशी',
    nameEn: 'Amit Joshi',
    partialName: 'अमित जो..',
    partialNameEn: 'Amit J..',
    city: 'जयपुर',
    cityEn: 'Jaipur',
    date: '22 नवंबर 2026',
    dateEn: '22 Nov 2026',
    rating: 4,
    photo: MODEL_PORTRAIT_IMAGE,
    photos: [MODEL_PORTRAIT_IMAGE, '/src/assets/images/shirt_ivory_oxford_1797676080186.jpg'],
    shirtName: 'ऑक्सफ़ोर्ड कॉटन शर्ट',
    shirtNameEn: 'Oxford Cotton Shirt',
    sizeBought: 'M',
    fitText: 'कंधे पर बढ़िया बैठी',
    fitTextEn: 'Spot-on shoulders',
    comment: 'ऑफ़िस के लिए ली थी, बिना ज़्यादा सिकुड़न के शाम तक एकदम साफ़ रहती है।',
    commentEn: 'Picked it for workdays and it stays crisp through the evening with minimal creasing.',
  },
  {
    id: 'rev-4',
    shirtId: 'sand-check',
    name: 'विकास पटेल',
    nameEn: 'Vikas Patel',
    partialName: 'विकास प..',
    partialNameEn: 'Vikas P..',
    city: 'अहमदाबाद',
    cityEn: 'Ahmedabad',
    date: '09 नवंबर 2026',
    dateEn: '09 Nov 2026',
    rating: 5,
    photo: '/src/assets/images/shirt_sand_check_1797676080142.jpg',
    photos: ['/src/assets/images/shirt_sand_check_1797676080142.jpg'],
    shirtName: 'रेतीली चेक कॉटन शर्ट',
    shirtNameEn: 'Sand Check Cotton Shirt',
    sizeBought: 'XL',
    fitText: 'एकदम सही फ़िट',
    fitTextEn: 'True to size',
    comment: 'रेतीला रंग तस्वीर जैसा ही साफ़ और नर्म है। जींस के साथ बहुत जँचता है।',
    commentEn: 'Warm sand check looks just like the photos and pairs cleanly with dark denim.',
  },
  {
    id: 'rev-5',
    shirtId: 'slate-poplin',
    name: 'नीरज मेहता',
    nameEn: 'Neeraj Mehta',
    partialName: 'नीरज मे..',
    partialNameEn: 'Neeraj M..',
    city: 'इंदौर',
    cityEn: 'Indore',
    date: '19 अक्टूबर 2026',
    dateEn: '19 Oct 2026',
    rating: 4,
    photo: '/src/assets/images/shirt_slate_poplin_1797676080741.jpg',
    photos: ['/src/assets/images/shirt_slate_poplin_1797676080741.jpg', FABRIC_MACRO_IMAGE],
    shirtName: 'स्लेट पॉपलिन शर्ट',
    shirtNameEn: 'Slate Poplin Shirt',
    sizeBought: 'L',
    fitText: 'हल्का कसा, साफ़ लुक',
    fitTextEn: 'Tailored & sharp',
    comment: 'कॉलर बढ़िया खड़ा रहता है। अगर ढीला पहनते हैं तो एक साइज़ बड़ा लें।',
    commentEn: 'Crisp collar that stays neat. Size up one if you prefer a roomier fit.',
  },
  {
    id: 'rev-6',
    shirtId: 'natural-linen',
    name: 'करन देसाई',
    nameEn: 'Karan Desai',
    partialName: 'करन दे..',
    partialNameEn: 'Karan D..',
    city: 'सूरत',
    cityEn: 'Surat',
    date: '28 सितंबर 2026',
    dateEn: '28 Sep 2026',
    rating: 4,
    photo: '/src/assets/images/vastra_linen_shirt_1797589059857.jpg',
    photos: ['/src/assets/images/vastra_linen_shirt_1797589059857.jpg'],
    shirtName: 'नेचुरल लिनेन शर्ट',
    shirtNameEn: 'Natural Linen Shirt',
    sizeBought: 'M',
    fitText: 'एकदम सही फ़िट',
    fitTextEn: 'True to size',
    comment: 'कपड़ा बेहद हल्का है और गर्मियों के लिए काफ़ी अच्छा है।',
    commentEn: 'Super breathable linen blend, ideal for humid days.',
  },
];

export const SHIRTS_CATALOG: ShirtItem[] = [
  {
    id: 'ivory-oxford',
    name: 'ऑक्सफ़ोर्ड कॉटन शर्ट',
    nameEn: 'Oxford Cotton Shirt',
    shortLine: 'साफ़ बुनाई वाली क्लासिक शर्ट जो दफ़्तर और हर दिन दोनों में जँचती है।',
    shortLineEn: 'Crisp button-down weave crafted for both workdays and easy weekends.',
    fabric: 'शुद्ध कॉटन',
    fabricEn: 'Pure Cotton',
    fit: 'रेगुलर फिट',
    fitEn: 'Regular Fit',
    mrp: 1499,
    price: 899,
    stockLeft: 3,
    rating: 4.7,
    reviewCount: 142,
    categories: ['oxford', 'office', 'under999'],
    popularity: 98,
    isNew: true,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    note: 'नया स्टॉक',
    noteEn: 'New',
    swatches: [
      {
        id: 'ivory',
        label: 'क्रीम सफ़ेद',
        labelEn: 'Cream Ivory',
        hex: '#EFECE3',
        image: '/src/assets/images/shirt_ivory_oxford_1797676080186.jpg',
      },
      {
        id: 'sky',
        label: 'हल्का नीला',
        labelEn: 'Soft Blue',
        hex: '#8EA2B5',
        image: '/src/assets/images/vastra_oxford_shirt_1797589058967.jpg',
      },
      {
        id: 'sand',
        label: 'रेतीला भूरा',
        labelEn: 'Warm Sand',
        hex: '#CBB89D',
        image: '/src/assets/images/vastra_linen_shirt_1797589059857.jpg',
      },
    ],
    care: [
      'ठंडे पानी में मिलते-जुलते रंगों के साथ धोएँ',
      'ब्लीच का इस्तेमाल न करें, छाँव में सुखाएँ',
      'कॉलर सीधा रखने के लिए हल्की गर्म प्रेस करें',
    ],
    careEn: [
      'Machine wash cold with similar colors',
      'Do not bleach; dry in shade',
      'Warm iron on reverse for a crisp collar',
    ],
  },
  {
    id: 'clay-linen',
    name: 'टेराकोटा लिनेन शर्ट',
    nameEn: 'Terracotta Linen Shirt',
    shortLine: 'गर्मियों के लिए हल्का और हवादार यूरोपीय लिनेन फ़ैब्रिक।',
    shortLineEn: 'Lightweight, breathable European linen woven for warm Indian days.',
    fabric: 'शुद्ध लिनेन',
    fabricEn: 'Pure Linen',
    fit: 'रिलैक्स्ड फिट',
    fitEn: 'Relaxed Fit',
    mrp: 1999,
    price: 1299,
    stockLeft: 4,
    rating: 4.6,
    reviewCount: 118,
    categories: ['linen', 'festive'],
    popularity: 95,
    isNew: true,
    sizes: ['S', 'M', 'L', 'XL'],
    note: 'लोकप्रिय',
    noteEn: 'Popular',
    swatches: [
      {
        id: 'clay',
        label: 'गेरुआ',
        labelEn: 'Clay Rust',
        hex: '#9E4B23',
        image: '/src/assets/images/shirt_clay_linen_1797676080505.jpg',
      },
      {
        id: 'oat',
        label: 'ओटमील',
        labelEn: 'Oatmeal',
        hex: '#D2C4B0',
        image: '/src/assets/images/vastra_linen_shirt_1797589059857.jpg',
      },
      {
        id: 'olive',
        label: 'ऑलिव हरा',
        labelEn: 'Olive Sage',
        hex: '#6C7354',
        image: '/src/assets/images/shirt_olive_twill_1797676080394.jpg',
      },
    ],
    care: [
      'हाथ से या हल्की मशीन धुलाई करें',
      'समतल जगह पर छाँव में सुखाएँ',
      'हल्की नमी में भाप वाली प्रेस बेहतर रहती है',
    ],
    careEn: [
      'Gentle cold wash or hand wash',
      'Dry flat in shade to keep the drape',
      'Steam lightly while slightly damp',
    ],
  },
  {
    id: 'olive-twill',
    name: 'ऑलिव ट्विल शर्ट',
    nameEn: 'Olive Twill Shirt',
    shortLine: 'नर्म ब्रश्ड ट्विल कपड़ा, शाम की मुलाक़ात और वीकेंड के लिए बढ़िया।',
    shortLineEn: 'Soft brushed cotton twill tailored for relaxed evenings and travel.',
    fabric: 'कॉटन ट्विल',
    fabricEn: 'Cotton Twill',
    fit: 'रेगुलर फिट',
    fitEn: 'Regular Fit',
    mrp: 1699,
    price: 1099,
    stockLeft: 9,
    rating: 4.5,
    reviewCount: 84,
    categories: ['festive'],
    popularity: 88,
    sizes: ['M', 'L', 'XL', 'XXL'],
    swatches: [
      {
        id: 'olive',
        label: 'ऑलिव हरा',
        labelEn: 'Olive Sage',
        hex: '#6C7354',
        image: '/src/assets/images/shirt_olive_twill_1797676080394.jpg',
      },
      {
        id: 'clay',
        label: 'गेरुआ',
        labelEn: 'Clay Rust',
        hex: '#9E4B23',
        image: '/src/assets/images/shirt_clay_linen_1797676080505.jpg',
      },
      {
        id: 'slate',
        label: 'स्लेट नीला',
        labelEn: 'Slate Blue',
        hex: '#718090',
        image: '/src/assets/images/shirt_slate_poplin_1797676080741.jpg',
      },
    ],
    care: [
      'उल्टा करके ठंडे पानी में धोएँ',
      'सीधी तेज़ धूप से बचाकर सुखाएँ',
      'मध्यम ताप पर प्रेस करें',
    ],
    careEn: [
      'Wash cold inside-out',
      'Avoid harsh direct sunlight while drying',
      'Iron on medium setting',
    ],
  },
  {
    id: 'sand-check',
    name: 'रेतीली चेक कॉटन शर्ट',
    nameEn: 'Sand Check Cotton Shirt',
    shortLine: 'महीन ब्राउन चेक डिज़ाइन जो जींस और चिनोज़ दोनों के साथ खिलता है।',
    shortLineEn: 'Fine espresso windowpane check that pairs effortlessly with chinos or denim.',
    fabric: 'कॉम्बड कॉटन',
    fabricEn: 'Combed Cotton',
    fit: 'स्मार्ट फिट',
    fitEn: 'Smart Fit',
    mrp: 1599,
    price: 999,
    stockLeft: 2,
    rating: 4.8,
    reviewCount: 96,
    categories: ['office', 'under999'],
    popularity: 91,
    isNew: true,
    sizes: ['S', 'M', 'L', 'XL'],
    swatches: [
      {
        id: 'sandcheck',
        label: 'सैंड चेक',
        labelEn: 'Sand Check',
        hex: '#C8B9A3',
        image: '/src/assets/images/shirt_sand_check_1797676080142.jpg',
      },
      {
        id: 'ivory',
        label: 'क्रीम सफ़ेद',
        labelEn: 'Cream Ivory',
        hex: '#EFECE3',
        image: '/src/assets/images/shirt_ivory_oxford_1797676080186.jpg',
      },
      {
        id: 'espresso',
        label: 'गहरा कॉफ़ी',
        labelEn: 'Espresso',
        hex: '#4A392E',
        image: '/src/assets/images/shirt_clay_linen_1797676080505.jpg',
      },
    ],
    care: [
      'सामान्य ठंडे पानी में धोएँ',
      'हल्के डिटरजेंट का उपयोग करें',
      'छाँव में हैंगर पर सुखाएँ',
    ],
    careEn: [
      'Cold gentle machine wash',
      'Use mild liquid detergent',
      'Hang dry in shade',
    ],
  },
  {
    id: 'slate-poplin',
    name: 'स्लेट पॉपलिन शर्ट',
    nameEn: 'Slate Poplin Shirt',
    shortLine: 'साफ़ कॉलर और मुलायम पॉपलिन फ़िनिश — मीटिंग से डिनर तक सहज लुक।',
    shortLineEn: 'Smooth poplin cotton with a structured spread collar for clean daily polish.',
    fabric: 'पॉपलिन कॉटन',
    fabricEn: 'Poplin Cotton',
    fit: 'टेलर्ड फिट',
    fitEn: 'Tailored Fit',
    mrp: 1799,
    price: 1149,
    stockLeft: 11,
    rating: 4.4,
    reviewCount: 63,
    categories: ['office', 'oxford'],
    popularity: 82,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    swatches: [
      {
        id: 'slate',
        label: 'स्लेट नीला',
        labelEn: 'Slate Blue',
        hex: '#718090',
        image: '/src/assets/images/shirt_slate_poplin_1797676080741.jpg',
      },
      {
        id: 'ivory',
        label: 'क्रीम सफ़ेद',
        labelEn: 'Cream Ivory',
        hex: '#EFECE3',
        image: '/src/assets/images/shirt_ivory_oxford_1797676080186.jpg',
      },
      {
        id: 'olive',
        label: 'ऑलिव हरा',
        labelEn: 'Olive Sage',
        hex: '#6C7354',
        image: '/src/assets/images/shirt_olive_twill_1797676080394.jpg',
      },
    ],
    care: [
      'ठंडे पानी में अलग धोएँ',
      'तेज़ निचोड़ने से बचें',
      'हल्की गर्म प्रेस से क्रीज़ साफ़ रखें',
    ],
    careEn: [
      'Wash separately in cold water',
      'Do not wring tightly',
      'Warm iron for a sharp finish',
    ],
  },
  {
    id: 'natural-linen',
    name: 'नेचुरल लिनेन शर्ट',
    nameEn: 'Natural Linen Shirt',
    shortLine: 'सौम्य ओटमील रंग और बेहद मुलायम बुनाई — पूरे दिन ताज़गी का एहसास।',
    shortLineEn: 'Natural oatmeal tone with airy slub texture that stays cool all day.',
    fabric: 'लिनेन ब्लेंड',
    fabricEn: 'Linen Blend',
    fit: 'रिलैक्स्ड फिट',
    fitEn: 'Relaxed Fit',
    mrp: 1899,
    price: 1199,
    stockLeft: 5,
    rating: 4.6,
    reviewCount: 74,
    categories: ['linen', 'festive'],
    popularity: 86,
    sizes: ['S', 'M', 'L', 'XXL'],
    swatches: [
      {
        id: 'oat',
        label: 'ओटमील',
        labelEn: 'Oatmeal',
        hex: '#D2C4B0',
        image: '/src/assets/images/vastra_linen_shirt_1797589059857.jpg',
      },
      {
        id: 'clay',
        label: 'गेरुआ',
        labelEn: 'Clay Rust',
        hex: '#9E4B23',
        image: '/src/assets/images/shirt_clay_linen_1797676080505.jpg',
      },
      {
        id: 'sandcheck',
        label: 'सैंड चेक',
        labelEn: 'Sand Check',
        hex: '#C8B9A3',
        image: '/src/assets/images/shirt_sand_check_1797676080142.jpg',
      },
    ],
    care: [
      'हल्के हाथों से ठंडे पानी में धोएँ',
      'ड्राई क्लीन से रेशे लंबे चलते हैं',
      'छाँव में हवा में सुखाएँ',
    ],
    careEn: [
      'Hand wash gently in cold water',
      'Dry clean recommended for long life',
      'Air dry in shade',
    ],
  },
];

export const INITIAL_ORDER_HISTORY: PlacedShirtOrder[] = [
  {
    orderId: 'VS489204',
    isoDate: '2026-12-17',
    placedAt: '17 दिसंबर 2026',
    placedAtEn: '17 Dec 2026',
    status: 'transit',
    name: 'आरव शर्मा',
    phone: '9845021490',
    pincode: '110091',
    address: 'मकान 24, मयूर विहार फ़ेज़ 1, दिल्ली',
    paymentMethod: 'upi',
    items: [
      {
        shirtId: 'olive-twill',
        swatchId: 'olive',
        image: '/src/assets/images/shirt_olive_twill_1797676080394.jpg',
        inStock: true,
        name: 'ऑलिव ट्विल शर्ट',
        nameEn: 'Olive Twill Shirt',
        colorLabel: 'ऑलिव हरा',
        colorLabelEn: 'Olive Sage',
        colorHex: '#6C7354',
        size: 'M',
        quantity: 1,
        price: 1099,
      },
    ],
    subtotal: 1099,
    shipping: 0,
    total: 1099,
  },
  {
    orderId: 'VS482910',
    isoDate: '2026-12-12',
    placedAt: '12 दिसंबर 2026',
    placedAtEn: '12 Dec 2026',
    status: 'delivered',
    name: 'आरव शर्मा',
    phone: '9845021490',
    pincode: '110091',
    address: 'मकान 24, मयूर विहार फ़ेज़ 1, दिल्ली',
    paymentMethod: 'upi',
    items: [
      {
        shirtId: 'ivory-oxford',
        swatchId: 'ivory',
        image: '/src/assets/images/shirt_ivory_oxford_1797676080186.jpg',
        inStock: true,
        name: 'ऑक्सफ़ोर्ड कॉटन शर्ट',
        nameEn: 'Oxford Cotton Shirt',
        colorLabel: 'क्रीम सफ़ेद',
        colorLabelEn: 'Cream Ivory',
        colorHex: '#EFECE3',
        size: 'M',
        quantity: 1,
        price: 899,
      },
    ],
    subtotal: 899,
    shipping: 49,
    total: 948,
  },
  {
    orderId: 'VS469104',
    isoDate: '2026-11-28',
    placedAt: '28 नवंबर 2026',
    placedAtEn: '28 Nov 2026',
    status: 'delivered',
    name: 'आरव शर्मा',
    phone: '9845021490',
    pincode: '110091',
    address: 'मकान 24, मयूर विहार फ़ेज़ 1, दिल्ली',
    paymentMethod: 'cod',
    items: [
      {
        shirtId: 'clay-linen',
        swatchId: 'clay',
        image: '/src/assets/images/shirt_clay_linen_1797676080505.jpg',
        inStock: true,
        name: 'टेराकोटा लिनेन शर्ट',
        nameEn: 'Terracotta Linen Shirt',
        colorLabel: 'गेरुआ',
        colorLabelEn: 'Clay Rust',
        colorHex: '#9E4B23',
        size: 'L',
        quantity: 1,
        price: 1299,
      },
    ],
    subtotal: 1299,
    shipping: 0,
    total: 1299,
  },
  {
    orderId: 'VS451822',
    isoDate: '2026-10-14',
    placedAt: '14 अक्टूबर 2026',
    placedAtEn: '14 Oct 2026',
    status: 'delivered',
    name: 'आरव शर्मा',
    phone: '9845021490',
    pincode: '110091',
    address: 'मकान 24, मयूर विहार फ़ेज़ 1, दिल्ली',
    paymentMethod: 'card',
    items: [
      {
        shirtId: 'sand-check',
        swatchId: 'sandcheck',
        image: '/src/assets/images/shirt_sand_check_1797676080142.jpg',
        inStock: true,
        name: 'रेतीली चेक कॉटन शर्ट',
        nameEn: 'Sand Check Cotton Shirt',
        colorLabel: 'सैंड चेक',
        colorLabelEn: 'Sand Check',
        colorHex: '#C8B9A3',
        size: 'M',
        quantity: 1,
        price: 999,
      },
      {
        shirtId: 'slate-poplin',
        swatchId: 'slate',
        image: '/src/assets/images/shirt_slate_poplin_1797676080741.jpg',
        inStock: true,
        name: 'स्लेट पॉपलिन शर्ट',
        nameEn: 'Slate Poplin Shirt',
        colorLabel: 'स्लेट नीला',
        colorLabelEn: 'Slate Blue',
        colorHex: '#718090',
        size: 'M',
        quantity: 1,
        price: 1149,
      },
    ],
    subtotal: 2148,
    shipping: 0,
    total: 2148,
  },
  {
    orderId: 'VS437915',
    isoDate: '2026-08-22',
    placedAt: '22 अगस्त 2026',
    placedAtEn: '22 Aug 2026',
    status: 'cancelled',
    name: 'आरव शर्मा',
    phone: '9845021490',
    pincode: '110091',
    address: 'मकान 24, मयूर विहार फ़ेज़ 1, दिल्ली',
    paymentMethod: 'cod',
    items: [
      {
        shirtId: 'natural-linen',
        swatchId: 'oat',
        image: '/src/assets/images/vastra_linen_shirt_1797589059857.jpg',
        inStock: true,
        name: 'नेचुरल लिनेन शर्ट',
        nameEn: 'Natural Linen Shirt',
        colorLabel: 'ओटमील',
        colorLabelEn: 'Oatmeal',
        colorHex: '#D2C4B0',
        size: 'L',
        quantity: 1,
        price: 1199,
      },
    ],
    subtotal: 1199,
    shipping: 0,
    total: 1199,
  },
  {
    orderId: 'VS419308',
    isoDate: '2026-07-05',
    placedAt: '05 जुलाई 2026',
    placedAtEn: '05 Jul 2026',
    status: 'delivered',
    name: 'आरव शर्मा',
    phone: '9845021490',
    pincode: '110091',
    address: 'मकान 24, मयूर विहार फ़ेज़ 1, दिल्ली',
    paymentMethod: 'upi',
    items: [
      {
        shirtId: 'indigo-handloom-old',
        swatchId: 'indigo',
        image: '/src/assets/images/vastra_oxford_shirt_1797589058967.jpg',
        inStock: false,
        name: 'हैंडलूम इंडिगो कॉटन शर्ट',
        nameEn: 'Handloom Indigo Cotton Shirt',
        colorLabel: 'हल्का नीला',
        colorLabelEn: 'Soft Blue',
        colorHex: '#6F869D',
        size: 'M',
        quantity: 1,
        price: 1249,
      },
    ],
    subtotal: 1249,
    shipping: 0,
    total: 1249,
  },
  {
    orderId: 'VS398412',
    isoDate: '2026-03-19',
    placedAt: '19 मार्च 2026',
    placedAtEn: '19 Mar 2026',
    status: 'delivered',
    name: 'आरव शर्मा',
    phone: '9845021490',
    pincode: '110091',
    address: 'मकान 24, मयूर विहार फ़ेज़ 1, दिल्ली',
    paymentMethod: 'upi',
    items: [
      {
        shirtId: 'ivory-oxford',
        swatchId: 'sky',
        image: '/src/assets/images/vastra_oxford_shirt_1797589058967.jpg',
        inStock: true,
        name: 'ऑक्सफ़ोर्ड कॉटन शर्ट',
        nameEn: 'Oxford Cotton Shirt',
        colorLabel: 'हल्का नीला',
        colorLabelEn: 'Soft Blue',
        colorHex: '#8EA2B5',
        size: 'M',
        quantity: 2,
        price: 899,
      },
    ],
    subtotal: 1798,
    shipping: 0,
    total: 1798,
  },
  {
    orderId: 'VS362709',
    isoDate: '2025-11-11',
    placedAt: '11 नवंबर 2025',
    placedAtEn: '11 Nov 2025',
    status: 'delivered',
    name: 'आरव शर्मा',
    phone: '9845021490',
    pincode: '110091',
    address: 'मकान 24, मयूर विहार फ़ेज़ 1, दिल्ली',
    paymentMethod: 'card',
    items: [
      {
        shirtId: 'rust-flannel-old',
        swatchId: 'rust',
        image: '/src/assets/images/shirt_clay_linen_1797676080505.jpg',
        inStock: false,
        name: 'ब्रश्ड रस्ट फ़्लैनल शर्ट',
        nameEn: 'Brushed Rust Flannel Shirt',
        colorLabel: 'गहरा गेरुआ',
        colorLabelEn: 'Deep Rust',
        colorHex: '#8C4527',
        size: 'L',
        quantity: 1,
        price: 1399,
      },
    ],
    subtotal: 1399,
    shipping: 0,
    total: 1399,
  },
  {
    orderId: 'VS341056',
    isoDate: '2025-07-24',
    placedAt: '24 जुलाई 2025',
    placedAtEn: '24 Jul 2025',
    status: 'delivered',
    name: 'आरव शर्मा',
    phone: '9845021490',
    pincode: '110091',
    address: 'मकान 24, मयूर विहार फ़ेज़ 1, दिल्ली',
    paymentMethod: 'upi',
    items: [
      {
        shirtId: 'natural-linen',
        swatchId: 'oat',
        image: '/src/assets/images/vastra_linen_shirt_1797589059857.jpg',
        inStock: true,
        name: 'नेचुरल लिनेन शर्ट',
        nameEn: 'Natural Linen Shirt',
        colorLabel: 'ओटमील',
        colorLabelEn: 'Oatmeal',
        colorHex: '#D2C4B0',
        size: 'M',
        quantity: 1,
        price: 1199,
      },
    ],
    subtotal: 1199,
    shipping: 0,
    total: 1199,
  },
  {
    orderId: 'VS309884',
    isoDate: '2024-12-08',
    placedAt: '08 दिसंबर 2024',
    placedAtEn: '08 Dec 2024',
    status: 'delivered',
    name: 'आरव शर्मा',
    phone: '9845021490',
    pincode: '110091',
    address: 'मकान 24, मयूर विहार फ़ेज़ 1, दिल्ली',
    paymentMethod: 'cod',
    items: [
      {
        shirtId: 'olive-twill',
        swatchId: 'olive',
        image: '/src/assets/images/shirt_olive_twill_1797676080394.jpg',
        inStock: true,
        name: 'ऑलिव ट्विल शर्ट',
        nameEn: 'Olive Twill Shirt',
        colorLabel: 'ऑलिव हरा',
        colorLabelEn: 'Olive Sage',
        colorHex: '#6C7354',
        size: 'M',
        quantity: 1,
        price: 1099,
      },
    ],
    subtotal: 1099,
    shipping: 0,
    total: 1099,
  },
];

export function getShirtGallery(shirt: ShirtItem, activeSwatchId: string): ShirtGallerySlide[] {
  const primary = shirt.swatches.find((s) => s.id === activeSwatchId) ?? shirt.swatches[0];
  return [
    { id: `${shirt.id}-front`, kind: 'image', image: primary.image, captionIndex: 0 },
    { id: `${shirt.id}-back`, kind: 'image', image: BACK_VIEW_IMAGE, captionIndex: 1 },
    { id: `${shirt.id}-fabric`, kind: 'image', image: FABRIC_MACRO_IMAGE, captionIndex: 2 },
    { id: `${shirt.id}-model`, kind: 'image', image: MODEL_PORTRAIT_IMAGE, captionIndex: 3 },
    { id: `${shirt.id}-chart`, kind: 'size-chart', captionIndex: 4 },
  ];
}

export function getDiscountPercent(mrp: number, price: number): number {
  if (mrp <= price) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

export function getShirtText(shirt: ShirtItem, lang: StoreLang) {
  return {
    name: lang === 'hi' ? shirt.name : shirt.nameEn,
    shortLine: lang === 'hi' ? shirt.shortLine : shirt.shortLineEn,
    fabric: lang === 'hi' ? shirt.fabric : shirt.fabricEn,
    fit: lang === 'hi' ? shirt.fit : shirt.fitEn,
    note: lang === 'hi' ? shirt.note : shirt.noteEn,
    care: lang === 'hi' ? shirt.care : shirt.careEn,
  };
}

export function getSwatchLabel(swatch: ShirtSwatch, lang: StoreLang): string {
  return lang === 'hi' ? swatch.label : swatch.labelEn;
}

export function formatRupee(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function generateOrderCode(): string {
  return `VS${Math.floor(100000 + Math.random() * 900000)}`;
}

export function maskReviewerName(fullName: string): string {
  const clean = fullName.trim();
  if (!clean) return 'ग्राहक';
  const parts = clean.split(/\s+/);
  if (parts.length === 1) {
    return parts[0].length > 3 ? `${parts[0].slice(0, 3)}..` : parts[0];
  }
  const first = parts[0];
  const lastInitial = parts[1].slice(0, 2);
  return `${first} ${lastInitial}..`;
}

export function resolveOrderItemImage(item: PlacedShirtOrderItem): string | null {
  if (item.image) return item.image;
  const byId = item.shirtId ? SHIRTS_CATALOG.find((s) => s.id === item.shirtId) : undefined;
  const byName =
    byId ??
    SHIRTS_CATALOG.find(
      (s) => s.name === item.name || (item.nameEn && s.nameEn === item.nameEn)
    );
  if (!byName) return null;
  const sw =
    byName.swatches.find(
      (w) => w.id === item.swatchId || w.label === item.colorLabel || w.hex === item.colorHex
    ) ?? byName.swatches[0];
  return sw.image;
}

export const BEST_SELLER_IDS = ['ivory-oxford', 'clay-linen'] as const;

export function findCouponDefinition(rawCode: string): CouponDefinition | null {
  const clean = rawCode.trim().toUpperCase();
  if (clean === 'VASTRA10') {
    return COUPON_CATALOG.find((c) => c.code === 'FIRST10') ?? null;
  }
  return COUPON_CATALOG.find((c) => c.code === clean) ?? null;
}

export function computeCouponDiscount(
  coupon: CouponDefinition | null,
  subtotal: number
): { valid: boolean; discount: number; minOrderMissing: boolean } {
  if (!coupon || subtotal <= 0) {
    return { valid: false, discount: 0, minOrderMissing: false };
  }
  if (subtotal < coupon.minOrder) {
    return { valid: false, discount: 0, minOrderMissing: true };
  }
  const discount =
    coupon.type === 'percent'
      ? Math.round((subtotal * coupon.value) / 100)
      : Math.min(subtotal, coupon.value);
  return { valid: true, discount, minOrderMissing: false };
}

export const CATEGORY_TILES: CategoryTile[] = [
  {
    id: 'all',
    labelHi: 'सभी शर्ट्स',
    labelEn: 'All Shirts',
    image: HERO_BANNER_IMAGE,
  },
  {
    id: 'linen',
    labelHi: 'शुद्ध लिनेन',
    labelEn: 'Pure Linen',
    image: '/src/assets/images/shirt_clay_linen_1797676080505.jpg',
  },
  {
    id: 'oxford',
    labelHi: 'ऑक्सफ़ोर्ड कॉटन',
    labelEn: 'Oxford Cotton',
    image: '/src/assets/images/shirt_ivory_oxford_1797676080186.jpg',
  },
  {
    id: 'festive',
    labelHi: 'फ़ेस्टिव',
    labelEn: 'Festive',
    image: '/src/assets/images/shirt_olive_twill_1797676080394.jpg',
  },
  {
    id: 'office',
    labelHi: 'ऑफ़िस वियर',
    labelEn: 'Office Wear',
    image: '/src/assets/images/shirt_slate_poplin_1797676080741.jpg',
  },
  {
    id: 'under999',
    labelHi: '₹999 के अंदर',
    labelEn: 'Under ₹999',
    image: '/src/assets/images/shirt_sand_check_1797676080142.jpg',
  },
];

export const DEAL_SHIRT_IDS = ['ivory-oxford', 'sand-check', 'olive-twill', 'clay-linen'] as const;

export function getLocalizedProfileName(name: string, lang: StoreLang): string {
  const clean = name.trim();
  if (!clean) return lang === 'hi' ? 'अतिथि ग्राहक' : 'Guest Shopper';
  if (clean === 'आरव शर्मा' || clean.toLowerCase() === 'aarav sharma') {
    return lang === 'hi' ? 'आरव शर्मा' : 'Aarav Sharma';
  }
  return clean;
}

const SEARCH_TERM_MAP: Array<[string, string]> = [
  ['लिनेन', 'Linen'],
  ['कॉटन', 'Cotton'],
  ['ऑलिव', 'Olive'],
  ['चेक', 'Check'],
  ['सफ़ेद', 'Ivory'],
  ['गेरुआ', 'Clay'],
  ['स्लेट', 'Slate'],
];

export function translateSearchTerm(term: string, lang: StoreLang): string {
  const low = term.trim().toLowerCase();
  for (const [hi, en] of SEARCH_TERM_MAP) {
    if (low === hi.toLowerCase() || low === en.toLowerCase()) {
      return lang === 'hi' ? hi : en;
    }
  }
  return term;
}

export function getDeliveryEstimateRange(lang: StoreLang, pincode?: string): string {
  const fastCity = pincode && /^(11|40|56|50|60|70|38|30)/.test(pincode);
  const startDays = fastCity ? 3 : 3;
  const endDays = fastCity ? 4 : 5;
  const start = new Date();
  start.setDate(start.getDate() + startDays);
  const end = new Date();
  end.setDate(end.getDate() + endDays);
  const locale = lang === 'hi' ? 'hi-IN' : 'en-IN';
  const startStr = start.toLocaleDateString(locale, { day: 'numeric', month: 'short' });
  const endStr = end.toLocaleDateString(locale, { day: 'numeric', month: 'short' });
  return `${startStr} – ${endStr}`;
}

export function computeHaversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export interface ExpressEligibilityResult {
  isValidPin: boolean;
  isWithin3Km: boolean;
  distanceKm: number | null;
}

export function checkExpressEligibility(
  customerPincode: string,
  storeHomePincode: string = DEFAULT_STORE_HOME_PINCODE
): ExpressEligibilityResult {
  const cleanCust = customerPincode.replace(/\D/g, '');
  const cleanStore = storeHomePincode.replace(/\D/g, '') || DEFAULT_STORE_HOME_PINCODE;

  if (!/^\d{6}$/.test(cleanCust) || !/^\d{6}$/.test(cleanStore)) {
    return { isValidPin: false, isWithin3Km: false, distanceKm: null };
  }

  if (cleanCust === cleanStore) {
    return { isValidPin: true, isWithin3Km: true, distanceKm: 0.4 };
  }

  const storeCoord = PINCODE_COORDINATES[cleanStore];
  const custCoord = PINCODE_COORDINATES[cleanCust];
  if (storeCoord && custCoord) {
    const dist =
      Math.round(computeHaversineKm(storeCoord.lat, storeCoord.lng, custCoord.lat, custCoord.lng) * 10) /
      10;
    return {
      isValidPin: true,
      isWithin3Km: dist <= EXPRESS_RADIUS_KM,
      distanceKm: dist,
    };
  }

  // Fallback for custom 6-digit store PINs configured in Admin Mode: same 5-digit zone within ±2
  if (cleanCust.slice(0, 5) === cleanStore.slice(0, 5)) {
    const diff = Math.abs(Number(cleanCust) - Number(cleanStore));
    if (diff <= 2) {
      const approx = Math.round(diff * 1.1 * 10) / 10;
      return {
        isValidPin: true,
        isWithin3Km: approx <= EXPRESS_RADIUS_KM,
        distanceKm: approx,
      };
    }
  }

  return { isValidPin: true, isWithin3Km: false, distanceKm: null };
}

export function getServiceablePincodesWithin3Km(
  storeHomePincode: string = DEFAULT_STORE_HOME_PINCODE
): string[] {
  const cleanStore = storeHomePincode.replace(/\D/g, '') || DEFAULT_STORE_HOME_PINCODE;
  const knownPins = Object.keys(PINCODE_COORDINATES);
  const matching = knownPins.filter((pin) => checkExpressEligibility(pin, cleanStore).isWithin3Km);
  if (!matching.includes(cleanStore) && /^\d{6}$/.test(cleanStore)) {
    return [cleanStore, ...matching];
  }
  return matching;
}

export function getThumbImage(imageUrl: string): string {
  if (!imageUrl) return imageUrl;
  const prefix = '/src/assets/images/';
  if (imageUrl.startsWith(prefix) && !imageUrl.startsWith(`${prefix}thumbs/`)) {
    return `${prefix}thumbs/${imageUrl.slice(prefix.length)}`;
  }
  return imageUrl;
}

