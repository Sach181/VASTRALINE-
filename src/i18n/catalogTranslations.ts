import {
  CustomerLanguage,
  DeliveryAddress,
  HighlightLook,
  OrderItemSnapshot,
  OrderPaymentMethod,
  OrderStatus,
  PaymentMethodId,
  Product,
  SellerZone,
  SizeOption,
} from '../types';

interface LocalizedProductCopy {
  name: string;
  fabric: string;
  fit: string;
  description: string;
}

const PRODUCT_TRANSLATIONS: Record<string, Record<CustomerLanguage, LocalizedProductCopy>> = {
  'oxford-cotton-shirt': {
    en: {
      name: 'Oxford Cotton Shirt',
      fabric: '100% Combed Oxford Cotton',
      fit: 'Tailored Regular',
      description:
        'Crisp button-down collar Oxford shirt woven from breathable two-ply cotton. Steamed and ready to wear out of the bag.',
    },
    hi: {
      name: 'ऑक्सफ़ोर्ड सूती कमीज़',
      fabric: 'शुद्ध कॉम्बड ऑक्सफ़ोर्ड सूती कपड़ा',
      fit: 'सधा हुआ सामान्य फिट',
      description:
        'दो-परत हवादार सूती कपड़े से बनी साफ़-सुथरी बटन-कॉलर कमीज़। इस्त्री की हुई और तुरंत पहनने के लिए तैयार।',
    },
    hinglish: {
      name: 'Oxford Cotton Shirt',
      fabric: '100% Combed Oxford Cotton',
      fit: 'Tailored Regular Fit',
      description:
        'Saaf aur crisp button-down collar Oxford shirt, breathable cotton se bani hai. Steam press ki hui, turant pehnein.',
    },
  },
  'linen-blend-shirt': {
    en: {
      name: 'Linen Blend Shirt',
      fabric: '55% European Linen · 45% Cotton',
      fit: 'Relaxed Tailored',
      description:
        'Natural oatmeal-sand linen blend with horn-finish buttons and lightweight drape tailored for warm Indian evenings.',
    },
    hi: {
      name: 'लिनन मिश्रित कमीज़',
      fabric: 'लिनन और सूती कपड़ा मिश्रण',
      fit: 'आरामदायक सिला हुआ फिट',
      description:
        'हल्के बादामी रंग की मुलायम लिनन-सूती कमीज़, गर्म शामों और विशेष मुलाकातों के लिए एकदम उपयुक्त।',
    },
    hinglish: {
      name: 'Linen Blend Shirt',
      fabric: '55% Linen · 45% Cotton',
      fit: 'Relaxed Tailored Fit',
      description:
        'Natural sand colour ki lightweight linen blend shirt, garmi ki shaam aur outing ke liye perfect drape.',
    },
  },
  'everyday-cotton-tshirt': {
    en: {
      name: 'Everyday Cotton T-Shirt',
      fabric: '220 GSM Heavyweight Cotton',
      fit: 'Structured Crew',
      description:
        'Dense, soft-washed navy crewneck tee that holds its collar shape wash after wash. Ideal daily essential.',
    },
    hi: {
      name: 'दैनिक सूती टी-शर्ट',
      fabric: 'मोटा मुलायम सूती कपड़ा',
      fit: 'गोल-गला सटीक फिट',
      description:
        'गहरे नीले रंग की टिकाऊ सूती टी-शर्ट जिसका गला बार-बार धोने पर भी ढीला नहीं पड़ता। रोज़मर्रा के लिए श्रेष्ठ विकल्प।',
    },
    hinglish: {
      name: 'Everyday Cotton T-Shirt',
      fabric: '220 GSM Heavyweight Cotton',
      fit: 'Structured Crew Neck',
      description:
        'Soft-washed navy crewneck tee jo kai baar dhone ke baad bhi apna shape rakhti hai. Daily wear ke liye best.',
    },
  },
  'slim-fit-indigo-jeans': {
    en: {
      name: 'Slim Fit Indigo Jeans',
      fabric: '12.5 oz Comfort Stretch Denim',
      fit: 'Slim Tapered',
      description:
        'Deep indigo wash with subtle natural whiskering, copper rivets, and 2% elastane for effortless all-day movement.',
    },
    hi: {
      name: 'तंग-फिट नीली जींस',
      fabric: 'लचीला आरामदायक डेनिम कपड़ा',
      fit: 'तंग नीचे की ओर पतला फिट',
      description:
        'गहरे नीले रंग की मज़बूत जींस जिसमें हल्का लचीलापन है ताकि दिनभर चलने-फिरने में पूरा आराम मिले।',
    },
    hinglish: {
      name: 'Slim Fit Indigo Jeans',
      fabric: '12.5 oz Stretch Denim',
      fit: 'Slim Tapered Fit',
      description:
        'Deep indigo wash jeans copper rivets aur halke stretch ke saath, poora din pehenne mein comfortable.',
    },
  },
  'festive-cotton-kurta': {
    en: {
      name: 'Festive Cotton Kurta',
      fabric: 'Slub Handloom Cotton',
      fit: 'Straight Classic',
      description:
        'Ivory mandarin-collar kurta detailed with delicate tonal placket embroidery for weddings, poojas, and evening gatherings.',
    },
    hi: {
      name: 'उत्सव सूती कुर्ता',
      fabric: 'हथकरघा दानेदार सूती कपड़ा',
      fit: 'सीधा पारंपरिक फिट',
      description:
        'हाथीदांत जैसे सफ़ेद रंग का बंद-कॉलर कुर्ता, सामने हल्की कढ़ाई के साथ। विवाह, पूजा और त्योहारों के लिए उत्तम।',
    },
    hinglish: {
      name: 'Festive Cotton Kurta',
      fabric: 'Slub Handloom Cotton',
      fit: 'Straight Classic Fit',
      description:
        'Ivory mandarin-collar kurta halki kadhai ke saath, shaadi, pooja aur festive shaam ke liye shandar.',
    },
  },
  'pleated-chino-trousers': {
    en: {
      name: 'Pleated Chino Trousers',
      fabric: 'Twill Stretch Cotton',
      fit: 'Smart Tapered',
      description:
        'Clean-front pleated khaki chinos engineered with crease retention for office days and dinner plans alike.',
    },
    hi: {
      name: 'चुन्नटदार सूती पतलून',
      fabric: 'ट्विल लचीला सूती कपड़ा',
      fit: 'सजीला पतला फिट',
      description:
        'खाकी रंग की साफ़ चुन्नटदार पतलून जो दफ़्तर और रात्रि भोज दोनों में सिलवट-मुक्त और आकर्षक दिखती है।',
    },
    hinglish: {
      name: 'Pleated Chino Trousers',
      fabric: 'Twill Stretch Cotton',
      fit: 'Smart Tapered Fit',
      description:
        'Clean pleated khaki chinos jo office aur dinner dono ke liye crease-free aur classy look dete hain.',
    },
  },
  'bandhgala-evening-jacket': {
    en: {
      name: 'Bandhgala Evening Jacket',
      fabric: 'Structured Wool-Viscose Blend',
      fit: 'Sharp Tailored',
      description:
        'Midnight navy Jodhpuri bandhgala finished with antique brass buttons and subtle collar zari detailing.',
    },
    hi: {
      name: 'बंदगला शाही जैकेट',
      fabric: 'ऊनी-रेशमी मिश्रित कपड़ा',
      fit: 'सटीक सिला हुआ फिट',
      description:
        'गहरे नीले रंग की जोधपुरी बंदगला जैकेट, पीतल के पुराने बटनों और कॉलर पर हल्के ज़री काम से सजी हुई।',
    },
    hinglish: {
      name: 'Bandhgala Evening Jacket',
      fabric: 'Structured Wool-Viscose Blend',
      fit: 'Sharp Tailored Fit',
      description:
        'Midnight navy Jodhpuri bandhgala jacket antique brass buttons aur collar par halka zari work ke saath.',
    },
  },
  'mandarin-short-kurta': {
    en: {
      name: 'Mandarin Short Kurta',
      fabric: 'Breathable Cambric Cotton',
      fit: 'Easy Straight',
      description:
        'Light sage short kurta built for effortless pairing with indigo jeans or chinos all day.',
    },
    hi: {
      name: 'बंद-कॉलर छोटा कुर्ता',
      fabric: 'हवादार कैम्ब्रिक सूती कपड़ा',
      fit: 'सरल सीधा फिट',
      description:
        'हल्के हरे रंग का छोटा कुर्ता जिसे नीली जींस या खाकी पतलून के साथ आसानी से पहना जा सकता है।',
    },
    hinglish: {
      name: 'Mandarin Short Kurta',
      fabric: 'Breathable Cambric Cotton',
      fit: 'Easy Straight Fit',
      description:
        'Light sage short kurta jise aap indigo jeans ya chinos ke saath asaani se style kar sakte hain.',
    },
  },
  'white-leather-sneakers': {
    en: {
      name: 'Classic White Sneakers',
      fabric: 'Supple Faux Leather · Cushioned Sole',
      fit: 'UK Regular Fit',
      description:
        'Minimalist low-top white sneakers with soft padded collar and flexible rubber sole for effortless everyday wear.',
    },
    hi: {
      name: 'सफ़ेद क्लासिक स्नीकर्स',
      fabric: 'मुलायम चमड़ा-सदृश व गद्देदार तला',
      fit: 'सामान्य आरामदायक फिट',
      description:
        'दैनिक उपयोग के लिए साफ़-सुथरे सफ़ेद जूते, मुलायम अंदरूनी अस्तर और मज़बूत लचीले तले के साथ।',
    },
    hinglish: {
      name: 'Classic White Sneakers',
      fabric: 'Supple Faux Leather · Soft Sole',
      fit: 'UK Regular Fit',
      description:
        'Clean low-top white sneakers cushioned sole ke saath, jeans aur chinos dono par mast lagte hain.',
    },
  },
  'kolhapuri-leather-chappal': {
    en: {
      name: 'Handcrafted Kolhapuri Chappal',
      fabric: 'Braided Tan Leather · Grip Sole',
      fit: 'Comfortable Wide Fit',
      description:
        'Traditional tan braided leather chappal built with a cushioned footbed that pairs seamlessly with kurtas and jeans.',
    },
    hi: {
      name: 'हस्तनिर्मित कोल्हापुरी चप्पल',
      fabric: 'गुँथा हुआ भूरा चमड़ा · पकड़दार तला',
      fit: 'आरामदायक चौड़ा फिट',
      description:
        'पारंपरिक भूरे रंग की गुँथी हुई कोल्हापुरी चप्पल, जो कुर्ते और जींस दोनों के साथ आरामदायक रहती है।',
    },
    hinglish: {
      name: 'Handcrafted Kolhapuri Chappal',
      fabric: 'Braided Tan Leather · Grip Sole',
      fit: 'Comfortable Wide Fit',
      description:
        'Traditional tan Kolhapuri chappal soft footbed ke saath, kurta aur jeans dono ke saath perfect.',
    },
  },
  'black-penny-loafers': {
    en: {
      name: 'Black Leather Penny Loafers',
      fabric: 'Full-Grain Smooth Leather',
      fit: 'Slip-On Tailored Fit',
      description:
        'Sharp black penny loafers crafted for office meetings, dinner plans, and festive occasions.',
    },
    hi: {
      name: 'काले चमड़े के लोफ़र जूते',
      fabric: 'चिकना उच्च गुणवत्ता चमड़ा',
      fit: 'सरल सटीक फिट',
      description:
        'दफ़्तर की बैठकों, रात्रि भोज और समारोहों के लिए शानदार काले रंग के आरामदायक लोफ़र जूते।',
    },
    hinglish: {
      name: 'Black Leather Penny Loafers',
      fabric: 'Full-Grain Smooth Leather',
      fit: 'Slip-On Tailored Fit',
      description:
        'Sharp black penny loafers jo office meetings, dinner aur shaadi party mein classy look dete hain.',
    },
  },
  'kitchen-staples-combo': {
    en: {
      name: 'Basmati Rice & Olive Oil Pack',
      fabric: 'Sealed Fresh Pantry Pack',
      fit: 'Daily Kitchen Combo',
      description:
        'Everyday pantry combo featuring aged basmati rice, extra virgin olive oil, and raw crunchy almonds.',
    },
    hi: {
      name: 'बासमती चावल व जैतून तेल पैक',
      fabric: 'सुरक्षित ताज़ा रसोई पैक',
      fit: 'दैनिक रसोई समूह',
      description:
        'रोज़मर्रा की रसोई हेतु पुराने बासमती चावल, शुद्ध जैतून तेल और ताज़े बादाम का उपयोगी संग्रह।',
    },
    hinglish: {
      name: 'Basmati Rice & Olive Oil Pack',
      fabric: 'Sealed Fresh Pantry Pack',
      fit: 'Daily Kitchen Combo',
      description:
        'Daily kitchen combo jisme aged basmati chawal, olive oil aur crunchy badam milte hain.',
    },
  },
  'darjeeling-tea-coffee-set': {
    en: {
      name: 'Darjeeling Tea, Coffee & Honey',
      fabric: 'Freshly Roasted & Packed',
      fit: 'Morning Trio Pack',
      description:
        'Whole-leaf Darjeeling tea tin paired with roasted Arabica coffee beans and pure golden honey.',
    },
    hi: {
      name: 'दार्जिलिंग चाय, कॉफ़ी व शहद',
      fabric: 'ताज़ा भुना व सुरक्षित पैक',
      fit: 'प्रातः त्रय संग्रह',
      description:
        'सुगंधित दार्जिलिंग पत्ती चाय, भुनी हुई कॉफ़ी और शुद्ध सुनहरे शहद का उत्कृष्ट प्रातः पैक।',
    },
    hinglish: {
      name: 'Darjeeling Tea, Coffee & Honey',
      fabric: 'Freshly Roasted & Packed',
      fit: 'Morning Trio Pack',
      description:
        'Whole-leaf Darjeeling chai tin, roasted coffee beans aur pure honey ka morning combo.',
    },
  },
  'fresh-seasonal-fruit-bowl': {
    en: {
      name: 'Fresh Apple, Orange & Grapes',
      fabric: 'Handpicked Farm Fresh',
      fit: 'Chilled Daily Pack',
      description:
        'Handpicked crisp red apples, juicy oranges, and sweet seedless green grapes delivered fresh.',
    },
    hi: {
      name: 'ताज़े सेब, संतरा व अंगूर',
      fabric: 'चुने हुए ताज़ा खेत फल',
      fit: 'शीतल दैनिक टोकरी',
      description:
        'कुरकुरे लाल सेब, रसदार संतरे और मीठे हरे अंगूर — ताज़ा चुनकर आपके घर तक।',
    },
    hinglish: {
      name: 'Fresh Apple, Orange & Grapes',
      fabric: 'Handpicked Farm Fresh',
      fit: 'Chilled Daily Pack',
      description:
        'Taaze laal seb, raseele santre aur meethe hare angoor — fresh pick karke turant delivery.',
    },
  },
  'navy-commuter-backpack': {
    en: {
      name: 'Navy Water-Resistant Backpack',
      fabric: 'Water-Resistant Ballistic Nylon',
      fit: '22L · Fits 15.6" Laptop',
      description:
        'Sleek matte navy commuter backpack with padded laptop compartment, quick-access pocket, and ergonomic straps.',
    },
    hi: {
      name: 'गहरा नीला जलरोधी बैग',
      fabric: 'मज़बूत जलरोधी नायलॉन',
      fit: '२२ लीटर · लैपटॉप हेतु उपयुक्त',
      description:
        'गद्देदार लैपटॉप कक्ष और आरामदायक पट्टियों के साथ दैनिक यात्रा व दफ़्तर हेतु आकर्षक नीला बैग।',
    },
    hinglish: {
      name: 'Navy Water-Resistant Backpack',
      fabric: 'Water-Resistant Nylon',
      fit: '22L · Fits 15.6" Laptop',
      description:
        'Sleek navy backpack padded laptop sleeve aur water-resistant fabric ke saath, office aur travel ke liye best.',
    },
  },
  'blue-bottle-leather-wallet': {
    en: {
      name: 'Steel Bottle & Leather Wallet',
      fabric: '304 Stainless Steel · Tan Leather',
      fit: '750 ml + Bi-Fold Wallet',
      description:
        'Matte royal blue vacuum-insulated bottle paired with a compact tan leather bi-fold wallet for everyday carry.',
    },
    hi: {
      name: 'स्टील बोतल व चमड़े का बटुआ',
      fabric: 'स्टेनलेस स्टील · भूरा चमड़ा',
      fit: '७५० मिली + बटुआ',
      description:
        'शाही नीले रंग की तापरोधी बोतल और भूरे चमड़े के सुंदर बटुए का दैनिक उपयोगी जोड़ा।',
    },
    hinglish: {
      name: 'Steel Bottle & Leather Wallet',
      fabric: 'Stainless Steel · Tan Leather',
      fit: '750 ml + Bi-Fold Wallet',
      description:
        'Royal blue insulated steel bottle aur compact tan leather wallet ka smart everyday combo.',
    },
  },
  'navy-watch-aviator-set': {
    en: {
      name: 'Classic Watch & Sunglasses',
      fabric: 'Stainless Case · UV400 Lenses',
      fit: 'Universal Everyday Fit',
      description:
        'Navy sunray-dial analog wristwatch with stitched leather strap teamed with matte black UV400 aviator sunglasses.',
    },
    hi: {
      name: 'क्लासिक घड़ी व धूप का चश्मा',
      fabric: 'इस्पात आवरण · सुरक्षित काँच',
      fit: 'सर्व-उपयुक्त मानक आकार',
      description:
        'नीले डायल वाली सुंदर कलाई घड़ी और मैट काले धूप के चश्मे का आकर्षक जोड़ा।',
    },
    hinglish: {
      name: 'Classic Watch & Sunglasses',
      fabric: 'Steel Case · UV400 Lenses',
      fit: 'Universal Fit',
      description:
        'Navy dial leather strap watch aur matte black aviator sunglasses ka classy gift set.',
    },
  },
};

const HIGHLIGHT_TRANSLATIONS: Record<string, Record<CustomerLanguage, string>> = {
  'office-wear': {
    en: 'Office Wear',
    hi: 'दफ़्तर के वस्त्र',
    hinglish: 'Office Look',
  },
  'weekend-casual': {
    en: 'Weekend Casual',
    hi: 'आरामदायक वस्त्र',
    hinglish: 'Weekend Casual',
  },
  'wedding-season': {
    en: 'Wedding Season',
    hi: 'विवाह मौसम',
    hinglish: 'Shaadi Season',
  },
  'festive-kurta': {
    en: 'Festive Kurta',
    hi: 'त्योहारी कुर्ता',
    hinglish: 'Festive Kurta',
  },
};

const ADDRESS_TRANSLATIONS: Record<
  string,
  Record<CustomerLanguage, { label: string; area: string; fullAddress: string }>
> = {
  indiranagar: {
    en: {
      label: 'Home',
      area: 'Indiranagar',
      fullAddress: '100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru',
    },
    hi: {
      label: 'घर',
      area: 'इंदिरानगर',
      fullAddress: '१०० फ़ीट मार्ग, एचएएल दूसरा चरण, इंदिरानगर, बेंगलुरु',
    },
    hinglish: {
      label: 'Ghar',
      area: 'Indiranagar',
      fullAddress: '100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru',
    },
  },
  koramangala: {
    en: {
      label: 'Work',
      area: 'Koramangala',
      fullAddress: '4th Block, Near Sony World Signal, Koramangala, Bengaluru',
    },
    hi: {
      label: 'कार्यालय',
      area: 'कोरमंगला',
      fullAddress: 'चौथा खंड, सोनी वर्ल्ड सिग्नल के पास, कोरमंगला, बेंगलुरु',
    },
    hinglish: {
      label: 'Office',
      area: 'Koramangala',
      fullAddress: '4th Block, Sony World Signal ke paas, Koramangala, Bengaluru',
    },
  },
  hsr: {
    en: {
      label: 'Studio',
      area: 'HSR Layout',
      fullAddress: '27th Main Road, Sector 1, HSR Layout, Bengaluru',
    },
    hi: {
      label: 'स्टूडियो',
      area: 'एचएसआर लेआउट',
      fullAddress: '२७वाँ मुख्य मार्ग, सेक्टर १, एचएसआर लेआउट, बेंगलुरु',
    },
    hinglish: {
      label: 'Studio',
      area: 'HSR Layout',
      fullAddress: '27th Main Road, Sector 1, HSR Layout, Bengaluru',
    },
  },
  bandra: {
    en: {
      label: 'Flat',
      area: 'Bandra West',
      fullAddress: 'Pali Hill, Zig Zag Road, Bandra West, Mumbai',
    },
    hi: {
      label: 'आवास',
      area: 'बांद्रा पश्चिम',
      fullAddress: 'पाली हिल, ज़िग ज़ैग मार्ग, बांद्रा पश्चिम, मुंबई',
    },
    hinglish: {
      label: 'Flat',
      area: 'Bandra West',
      fullAddress: 'Pali Hill, Zig Zag Road, Bandra West, Mumbai',
    },
  },
};

const ORDER_STATUS_TRANSLATIONS: Record<OrderStatus, Record<CustomerLanguage, string>> = {
  Pending: {
    en: 'Pending',
    hi: 'प्रतीक्षित',
    hinglish: 'Pending',
  },
  Confirmed: {
    en: 'Confirmed',
    hi: 'पुष्ट',
    hinglish: 'Confirm',
  },
  Shipped: {
    en: 'Shipped',
    hi: 'रवाना',
    hinglish: 'Raste mein',
  },
  Delivered: {
    en: 'Delivered',
    hi: 'पहुंच गया',
    hinglish: 'Deliver hua',
  },
  Cancelled: {
    en: 'Cancelled',
    hi: 'रद्द',
    hinglish: 'Cancel',
  },
  'Returned - Amount added to wallet': {
    en: 'Returned - Amount added to wallet',
    hi: 'वापस हुआ - राशि बटुए में जोड़ी गई',
    hinglish: 'Returned - Amount wallet mein add hua',
  },
};

const PAYMENT_METHOD_TRANSLATIONS: Record<OrderPaymentMethod, Record<CustomerLanguage, string>> = {
  upi: {
    en: 'UPI',
    hi: 'यूपीआई',
    hinglish: 'UPI',
  },
  card: {
    en: 'Card',
    hi: 'कार्ड',
    hinglish: 'Card',
  },
  netbanking: {
    en: 'Net Banking',
    hi: 'नेट बैंकिंग',
    hinglish: 'Net Banking',
  },
  cod: {
    en: 'COD',
    hi: 'नकद भुगतान',
    hinglish: 'Cash on Delivery',
  },
  wallet: {
    en: 'Wallet',
    hi: 'बटुआ',
    hinglish: 'Wallet',
  },
};

const PAYMENT_STATUS_TRANSLATIONS: Record<
  'Paid' | 'COD Pending' | 'Failed',
  Record<CustomerLanguage, string>
> = {
  Paid: {
    en: 'Paid',
    hi: 'भुगतान पूर्ण',
    hinglish: 'Paid',
  },
  'COD Pending': {
    en: 'COD Pending',
    hi: 'डिलीवरी पर देय',
    hinglish: 'COD Pending',
  },
  Failed: {
    en: 'Failed',
    hi: 'विफल',
    hinglish: 'Failed',
  },
};

const SIZE_LABELS: Record<SizeOption, Record<CustomerLanguage, string>> = {
  S: { en: 'S', hi: 'छोटा', hinglish: 'S' },
  M: { en: 'M', hi: 'मध्यम', hinglish: 'M' },
  L: { en: 'L', hi: 'बड़ा', hinglish: 'L' },
  XL: { en: 'XL', hi: 'अति बड़ा', hinglish: 'XL' },
};

const RIDER_NAME_TRANSLATIONS: Record<string, string> = {
  'Vikram Singh': 'विक्रम सिंह',
  'Amit Patel': 'अमित पटेल',
  'Rohan Verma': 'रोहन वर्मा',
  'Karan Nair': 'करण नायर',
  'Suresh Yadav': 'सुरेश यादव',
};

const ZONE_TRANSLATIONS: Record<string, { name: string; sellerName: string }> = {
  'zone-delhi-south': {
    name: 'दिल्ली सहयोगी केंद्र',
    sellerName: 'कपूर मेन्सवेयर स्टूडियो',
  },
  'zone-jaipur-central': {
    name: 'जयपुर त्वरित क्षेत्र',
    sellerName: 'राजपूताना वस्त्र सहयोगी',
  },
};

const BANK_NAME_HINDI: Record<string, string> = {
  'HDFC Bank': 'एचडीएफसी बैंक',
  'ICICI Bank': 'आईसीआईसीआई बैंक',
  'State Bank of India': 'भारतीय स्टेट बैंक',
  'Axis Bank': 'एक्सिस बैंक',
  'Kotak Mahindra Bank': 'कोटक महिंद्रा बैंक',
};

export function getProductText(
  product: Product,
  language: CustomerLanguage
): LocalizedProductCopy {
  return (
    PRODUCT_TRANSLATIONS[product.id]?.[language] ?? {
      name: product.name,
      fabric: product.fabric,
      fit: product.fit,
      description: product.description,
    }
  );
}

export function getOrderItemName(
  item: Pick<OrderItemSnapshot, 'productId' | 'name'>,
  language: CustomerLanguage
): string {
  return PRODUCT_TRANSLATIONS[item.productId]?.[language]?.name ?? item.name;
}

export function getHighlightTitle(look: HighlightLook, language: CustomerLanguage): string {
  return HIGHLIGHT_TRANSLATIONS[look.id]?.[language] ?? look.title;
}

export function getAddressText(addr: DeliveryAddress, language: CustomerLanguage) {
  return (
    ADDRESS_TRANSLATIONS[addr.id]?.[language] ?? {
      label: addr.label,
      area: addr.area,
      fullAddress: addr.fullAddress,
    }
  );
}

export function getOrderStatusLabel(status: OrderStatus, language: CustomerLanguage): string {
  return ORDER_STATUS_TRANSLATIONS[status]?.[language] ?? status;
}

export function getPaymentMethodLabel(
  method: OrderPaymentMethod,
  language: CustomerLanguage
): string {
  return PAYMENT_METHOD_TRANSLATIONS[method]?.[language] ?? method;
}

export function getPaymentStatusLabel(
  status: 'Paid' | 'COD Pending' | 'Failed',
  language: CustomerLanguage
): string {
  return PAYMENT_STATUS_TRANSLATIONS[status]?.[language] ?? status;
}

export function getSizeLabel(size: SizeOption, language: CustomerLanguage): string {
  return SIZE_LABELS[size]?.[language] ?? size;
}

export function getDisplaySizeLabel(
  size: SizeOption,
  product: Pick<Product, 'section'>,
  language: CustomerLanguage
): string {
  if (product.section === 'footwear') {
    const map: Record<SizeOption, string> = { S: 'UK 7', M: 'UK 8', L: 'UK 9', XL: 'UK 10' };
    return map[size] ?? size;
  }
  if (product.section === 'grocery') {
    const map: Record<SizeOption, Record<CustomerLanguage, string>> = {
      S: { en: '250g', hi: '२५० ग्राम', hinglish: '250g' },
      M: { en: '500g', hi: '५०० ग्राम', hinglish: '500g' },
      L: { en: '1 kg', hi: '१ किग्रा', hinglish: '1 kg' },
      XL: { en: '2 kg', hi: '२ किग्रा', hinglish: '2 kg' },
    };
    return map[size]?.[language] ?? size;
  }
  if (product.section === 'other') {
    if (language === 'hi') return 'मानक';
    return 'Standard';
  }
  return getSizeLabel(size, language);
}

export function getRiderName(name: string, language: CustomerLanguage): string {
  if (language === 'hi') {
    return RIDER_NAME_TRANSLATIONS[name] ?? name;
  }
  return name;
}

export function getZoneText(zone: SellerZone, language: CustomerLanguage) {
  if (language === 'hi' && ZONE_TRANSLATIONS[zone.id]) {
    return ZONE_TRANSLATIONS[zone.id];
  }
  return { name: zone.name, sellerName: zone.sellerName };
}

export function getBankLabel(bank: string, language: CustomerLanguage): string {
  if (language === 'hi') {
    return BANK_NAME_HINDI[bank] ?? bank;
  }
  return bank;
}
