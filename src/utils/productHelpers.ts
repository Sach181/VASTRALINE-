import { CATEGORY_LABELS } from '../i18n/customerStrings';
import { getProductText } from '../i18n/catalogTranslations';
import {
  CustomerLanguage,
  Product,
  ProductAngle,
  ProductGalleryImage,
  SizeOption,
} from '../types';

export const GALLERY_ANGLES: ProductAngle[] = ['front', 'back', 'side', 'closeup', 'fit'];

export const ANGLE_LABELS: Record<CustomerLanguage, Record<ProductAngle, string>> = {
  en: {
    front: 'Front',
    back: 'Back',
    side: 'Side',
    closeup: 'Close-up',
    fit: 'Fit View',
  },
  hi: {
    front: 'सामने',
    back: 'पीछे',
    side: 'बगल',
    closeup: 'कपड़ा',
    fit: 'पहनावा',
  },
  hinglish: {
    front: 'Front',
    back: 'Back',
    side: 'Side',
    closeup: 'Close-up',
    fit: 'Fit View',
  },
};

const FALLBACK_FRAMING: Record<ProductAngle, { objectPosition: string; zoom: number }> = {
  front: { objectPosition: '50% 15%', zoom: 1 },
  back: { objectPosition: '50% 38%', zoom: 1.08 },
  side: { objectPosition: '28% 28%', zoom: 1.15 },
  closeup: { objectPosition: '50% 42%', zoom: 1.75 },
  fit: { objectPosition: '50% 60%', zoom: 1.04 },
};

export function buildProductGallery(product: Product): ProductGalleryImage[] {
  const savedByAngle = new Map<ProductAngle, ProductGalleryImage>();
  for (const img of product.gallery ?? []) {
    if (img?.angle && img?.url) {
      savedByAngle.set(img.angle, img);
    }
  }

  return GALLERY_ANGLES.map((angle) => {
    const saved = savedByAngle.get(angle);
    if (saved) return saved;
    const framing = FALLBACK_FRAMING[angle];
    return {
      angle,
      url: angle === 'front' ? product.image || '' : product.image || '',
      objectPosition: framing.objectPosition,
      zoom: framing.zoom,
      isFallback: angle !== 'front',
    };
  });
}

export function hasAllGeneratedAngles(product: Product): boolean {
  const saved = product.gallery ?? [];
  const generatedAngles = new Set(
    saved.filter((g) => g.isGenerated && g.url).map((g) => g.angle)
  );
  return (
    generatedAngles.has('back') &&
    generatedAngles.has('side') &&
    generatedAngles.has('closeup') &&
    generatedAngles.has('fit')
  );
}

export function getRelatedProducts(
  current: Product,
  allProducts: Product[],
  limit = 8
): Product[] {
  const currentKeywords = new Set(
    [
      ...(current.keywords ?? []),
      ...current.name.toLowerCase().split(/\s+/),
      ...current.fabric.toLowerCase().split(/\s+/),
    ]
      .map((w) => w.replace(/[^a-z0-9]/g, '').trim())
      .filter((w) => w.length >= 3)
  );
  const currentTags = new Set(current.tags.filter((t) => t !== 'All'));

  const scored = allProducts
    .filter((p) => p.active && p.id !== current.id)
    .map((candidate) => {
      let score = 0;
      if ((candidate.section ?? 'clothing') === (current.section ?? 'clothing')) score += 4;
      if (candidate.category === current.category) score += 5;

      for (const tag of candidate.tags) {
        if (tag !== 'All' && currentTags.has(tag)) score += 2;
      }

      const candWords = [
        ...(candidate.keywords ?? []),
        ...candidate.name.toLowerCase().split(/\s+/),
        ...candidate.fabric.toLowerCase().split(/\s+/),
      ]
        .map((w) => w.replace(/[^a-z0-9]/g, '').trim())
        .filter((w) => w.length >= 3);

      for (const w of new Set(candWords)) {
        if (currentKeywords.has(w)) score += 1.5;
      }

      const priceRatio =
        current.price > 0 ? Math.abs(candidate.price - current.price) / current.price : 1;
      if (priceRatio <= 0.35) score += 2;
      else if (priceRatio <= 0.6) score += 1;

      return { product: candidate, score, priceDiff: Math.abs(candidate.price - current.price) };
    })
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.priceDiff - b.priceDiff;
    });

  return scored.slice(0, limit).map((s) => s.product);
}

export interface SizeChartRow {
  size: SizeOption;
  col1: string;
  col2: string;
}

export function getProductSizeChart(product: Product): {
  isBottom: boolean;
  rows: SizeChartRow[];
} {
  const isBottom = product.category === 'Jeans' || product.category === 'Trousers';
  if (isBottom) {
    return {
      isBottom: true,
      rows: [
        { size: 'S', col1: '30"', col2: '40"' },
        { size: 'M', col1: '32"', col2: '41"' },
        { size: 'L', col1: '34"', col2: '41.5"' },
        { size: 'XL', col1: '36"', col2: '42"' },
      ],
    };
  }
  return {
    isBottom: false,
    rows: [
      { size: 'S', col1: '38"', col2: '27.5"' },
      { size: 'M', col1: '40"', col2: '28.5"' },
      { size: 'L', col1: '42"', col2: '29.5"' },
      { size: 'XL', col1: '44"', col2: '30.5"' },
    ],
  };
}

export function getLocalizedCareInstructions(
  product: Product,
  language: CustomerLanguage
): string[] {
  if (language === 'hi') {
    if (product.category === 'Party Wear') {
      return [
        'केवल शुष्क धुलाई (ड्राई क्लीन) कराएँ',
        'चौड़े हैंगर पर टाँगकर रखें',
        'सिलवट हटाने के लिए हल्की भाप दें',
      ];
    }
    if (product.category === 'Jeans') {
      return [
        'ठंडे पानी में उल्टा करके अलग धोएँ',
        'तेज़ रसायन या ब्लीच का प्रयोग न करें',
        'रंग सुरक्षित रखने हेतु छाया में सुखाएँ',
      ];
    }
    return [
      'ठंडे पानी में हल्के साबुन से धोएँ',
      'ब्लीच न करें और छाया में सुखाएँ',
      'उल्टी तरफ से हल्की या मध्यम इस्त्री करें',
    ];
  }
  if (language === 'hinglish') {
    if (product.category === 'Party Wear') {
      return [
        'Sirf dry clean karayein',
        'Broad hanger par store karein',
        'Crease hatane ke liye light steam dein',
      ];
    }
    if (product.category === 'Jeans') {
      return [
        'Thande paani mein ulta karke alag dhoyein',
        'Bleach ya harsh detergent use na karein',
        'Color bachane ke liye chhaaya mein sukhayein',
      ];
    }
    return [
      'Cold water mein gentle wash karein',
      'Bleach na karein; chhaaya mein sukhayein',
      'Ulte side se halki ya medium iron karein',
    ];
  }
  return (
    product.careInstructions ?? [
      'Machine wash cold with similar colors',
      'Do not bleach; dry in shade',
      'Warm iron on reverse side',
    ]
  );
}

export function searchCatalogProducts(
  products: Product[],
  rawQuery: string,
  language: CustomerLanguage
): Product[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];
  const terms = q.split(/\s+/).filter(Boolean);

  return products.filter((product) => {
    if (!product.active) return false;
    const loc = getProductText(product, language);
    const locCat = CATEGORY_LABELS[language][product.category];
    const haystack = [
      product.name,
      loc.name,
      product.category,
      locCat,
      product.fabric,
      loc.fabric,
      product.fit,
      loc.fit,
      product.description,
      loc.description,
      ...product.tags,
      ...(product.keywords ?? []),
    ]
      .join(' ')
      .toLowerCase();

    return terms.every((term) => haystack.includes(term));
  });
}
