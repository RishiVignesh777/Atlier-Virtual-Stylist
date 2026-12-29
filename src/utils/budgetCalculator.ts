import { OutfitOption, OutfitPiece, PieceRole } from '../types/stylist';

export type BudgetTierMode = 'as-styled' | 'high-street' | 'contemporary' | 'luxury';
export type CurrencyCode = 'USD' | 'EUR' | 'GBP';

export interface PiecePriceEstimate {
  piece: OutfitPiece;
  tierLabel: 'Affordable / High Street' | 'Contemporary' | 'Luxury / Investment';
  minUsd: number;
  maxUsd: number;
  midUsd: number;
}

export interface CategoryAllocation {
  category: 'Apparel & Layers' | 'Footwear' | 'Bags & Leather Goods' | 'Jewelry & Accents' | 'Hero Piece';
  minUsd: number;
  maxUsd: number;
  midUsd: number;
  sharePercent: number;
  color: string;
}

export interface OutfitBudgetSummary {
  pieces: PiecePriceEstimate[];
  totalMinUsd: number;
  totalMaxUsd: number;
  totalMidUsd: number;
  completeLookMinUsd: number;
  completeLookMaxUsd: number;
  completeLookMidUsd: number;
  allocations: CategoryAllocation[];
}

export const CURRENCY_META: Record<CurrencyCode, { symbol: string; rate: number; label: string }> = {
  USD: { symbol: '$', rate: 1, label: 'USD' },
  EUR: { symbol: '€', rate: 0.92, label: 'EUR' },
  GBP: { symbol: '£', rate: 0.79, label: 'GBP' },
};

export const BUDGET_TIER_OPTIONS: {
  id: BudgetTierMode;
  label: string;
  shortDesc: string;
}[] = [
  { id: 'as-styled', label: 'As Styled', shortDesc: 'Uses each piece’s curated tier mix' },
  { id: 'high-street', label: 'High Street', shortDesc: 'Budget-friendly accessible finds' },
  { id: 'contemporary', label: 'Contemporary', shortDesc: 'Mid-tier quality & natural fabrics' },
  { id: 'luxury', label: 'Luxury', shortDesc: 'Designer & heirloom investment pieces' },
];

type TierKey = 'high-street' | 'contemporary' | 'luxury';

const BASE_ROLE_RANGES: Record<PieceRole, Record<TierKey, [number, number]>> = {
  'Hero Piece': {
    'high-street': [48, 95],
    contemporary: [145, 295],
    luxury: [480, 1250],
  },
  Top: {
    'high-street': [30, 68],
    contemporary: [95, 210],
    luxury: [320, 780],
  },
  Bottom: {
    'high-street': [45, 95],
    contemporary: [130, 265],
    luxury: [390, 890],
  },
  Outerwear: {
    'high-street': [85, 165],
    contemporary: [220, 460],
    luxury: [750, 1950],
  },
  Footwear: {
    'high-street': [55, 115],
    contemporary: [165, 340],
    luxury: [520, 1080],
  },
  Bag: {
    'high-street': [42, 95],
    contemporary: [185, 420],
    luxury: [690, 1850],
  },
  'Jewelry & Accents': {
    'high-street': [22, 58],
    contemporary: [75, 195],
    luxury: [290, 790],
  },
};

function normalizeTierKey(
  tier?: 'Affordable / High Street' | 'Contemporary' | 'Luxury / Investment'
): TierKey {
  if (tier === 'Affordable / High Street') return 'high-street';
  if (tier === 'Luxury / Investment') return 'luxury';
  return 'contemporary';
}

function tierKeyToLabel(
  key: TierKey
): 'Affordable / High Street' | 'Contemporary' | 'Luxury / Investment' {
  if (key === 'high-street') return 'Affordable / High Street';
  if (key === 'luxury') return 'Luxury / Investment';
  return 'Contemporary';
}

/**
 * Applies material/silhouette modifiers so e.g. lambskin leather jacket
 * prices realistically higher than a cotton trench, and canvas tote lower
 * than structured saddle leather.
 */
function getItemMultiplier(piece: OutfitPiece): number {
  const text = `${piece.name} ${piece.description} ${piece.retailCategory || ''}`.toLowerCase();
  let mult = 1;

  if (piece.role === 'Outerwear') {
    if (text.includes('lambskin') || text.includes('leather') || text.includes('biker') || text.includes('moto')) {
      mult = 1.45;
    } else if (text.includes('cashmere') || text.includes('velvet')) {
      mult = 1.25;
    } else if (text.includes('wool')) {
      mult = 1.1;
    } else if (text.includes('cardigan') || text.includes('denim jacket')) {
      mult = 0.72;
    }
  } else if (piece.role === 'Top') {
    if (text.includes('cashmere')) mult = 1.35;
    else if (text.includes('silk') || text.includes('satin')) mult = 1.15;
    else if (text.includes('cable-knit') || text.includes('wool')) mult = 1.05;
    else if (text.includes('tee') || text.includes('t-shirt') || text.includes('tank')) mult = 0.48;
    else if (text.includes('poplin') || text.includes('cotton')) mult = 0.78;
  } else if (piece.role === 'Bag') {
    if (text.includes('canvas') || text.includes('raffia')) mult = 0.45;
    else if (text.includes('clutch') || text.includes('minaudière') || text.includes('wristlet')) mult = 0.85;
    else if (text.includes('structured') || text.includes('trapeze') || text.includes('briefcase')) mult = 1.15;
  } else if (piece.role === 'Footwear') {
    if (text.includes('boot')) mult = 1.28;
    else if (text.includes('stiletto') || text.includes('crystal')) mult = 1.15;
    else if (text.includes('sneaker')) mult = 0.85;
    else if (text.includes('loafer')) mult = 0.98;
  } else if (piece.role === 'Jewelry & Accents') {
    if (text.includes('watch') || text.includes('timepiece')) mult = 1.45;
    else if (text.includes('sunglasses') && text.includes('hoop')) mult = 1.25;
    else if (text.includes('sunglasses')) mult = 1.05;
    else if (text.includes('cuff')) mult = 0.9;
  } else if (piece.role === 'Bottom') {
    if (text.includes('leather')) mult = 1.55;
    else if (text.includes('wool')) mult = 1.12;
    else if (text.includes('denim') || text.includes('jean')) mult = 0.88;
  }

  return mult;
}

function roundToCleanPrice(val: number): number {
  if (val < 100) return Math.round(val / 5) * 5;
  if (val < 500) return Math.round(val / 10) * 10;
  return Math.round(val / 25) * 25;
}

export function estimatePiecePrice(
  piece: OutfitPiece,
  mode: BudgetTierMode = 'as-styled'
): PiecePriceEstimate {
  const tierKey: TierKey =
    mode === 'as-styled' ? normalizeTierKey(piece.priceTier) : mode;
  const [baseMin, baseMax] = BASE_ROLE_RANGES[piece.role]?.[tierKey] || [75, 160];
  const mult = getItemMultiplier(piece);

  const minUsd = Math.max(15, roundToCleanPrice(baseMin * mult));
  const maxUsd = Math.max(minUsd + 10, roundToCleanPrice(baseMax * mult));
  const midUsd = Math.round((minUsd + maxUsd) / 2);

  return {
    piece,
    tierLabel: tierKeyToLabel(tierKey),
    minUsd,
    maxUsd,
    midUsd,
  };
}

function mapRoleToAllocationCategory(
  role: PieceRole
): CategoryAllocation['category'] {
  if (role === 'Hero Piece') return 'Hero Piece';
  if (role === 'Footwear') return 'Footwear';
  if (role === 'Bag') return 'Bags & Leather Goods';
  if (role === 'Jewelry & Accents') return 'Jewelry & Accents';
  return 'Apparel & Layers';
}

const ALLOCATION_COLORS: Record<CategoryAllocation['category'], string> = {
  'Apparel & Layers': '#1c1917',
  Footwear: '#b3543b',
  'Bags & Leather Goods': '#c19a6b',
  'Jewelry & Accents': '#636b46',
  'Hero Piece': '#8a7964',
};

export function calculateOutfitBudget(
  outfit: OutfitOption,
  mode: BudgetTierMode = 'as-styled',
  excludedPieceIds: Set<string> = new Set()
): OutfitBudgetSummary {
  const estimates = outfit.pieces.map((p) => estimatePiecePrice(p, mode));

  let totalMinUsd = 0;
  let totalMaxUsd = 0;
  let completeLookMinUsd = 0;
  let completeLookMaxUsd = 0;

  const bucketMap = new Map<
    CategoryAllocation['category'],
    { minUsd: number; maxUsd: number }
  >();

  for (const est of estimates) {
    totalMinUsd += est.minUsd;
    totalMaxUsd += est.maxUsd;

    const isExcluded = excludedPieceIds.has(est.piece.id);
    if (!est.piece.isHeroItem) {
      completeLookMinUsd += est.minUsd;
      completeLookMaxUsd += est.maxUsd;
    }

    if (!isExcluded) {
      const cat = mapRoleToAllocationCategory(est.piece.role);
      const existing = bucketMap.get(cat) || { minUsd: 0, maxUsd: 0 };
      bucketMap.set(cat, {
        minUsd: existing.minUsd + est.minUsd,
        maxUsd: existing.maxUsd + est.maxUsd,
      });
    }
  }

  const activeMidTotal = Array.from(bucketMap.values()).reduce(
    (sum, b) => sum + (b.minUsd + b.maxUsd) / 2,
    0
  );

  const orderedCategories: CategoryAllocation['category'][] = [
    'Apparel & Layers',
    'Footwear',
    'Bags & Leather Goods',
    'Jewelry & Accents',
    'Hero Piece',
  ];

  const allocations: CategoryAllocation[] = orderedCategories
    .filter((cat) => bucketMap.has(cat))
    .map((cat) => {
      const b = bucketMap.get(cat)!;
      const midUsd = Math.round((b.minUsd + b.maxUsd) / 2);
      return {
        category: cat,
        minUsd: b.minUsd,
        maxUsd: b.maxUsd,
        midUsd,
        sharePercent: activeMidTotal > 0 ? Math.round((midUsd / activeMidTotal) * 100) : 0,
        color: ALLOCATION_COLORS[cat],
      };
    });

  return {
    pieces: estimates,
    totalMinUsd,
    totalMaxUsd,
    totalMidUsd: Math.round((totalMinUsd + totalMaxUsd) / 2),
    completeLookMinUsd,
    completeLookMaxUsd,
    completeLookMidUsd: Math.round((completeLookMinUsd + completeLookMaxUsd) / 2),
    allocations,
  };
}

export function formatMoney(amountUsd: number, currency: CurrencyCode = 'USD'): string {
  const meta = CURRENCY_META[currency];
  const converted = Math.round(amountUsd * meta.rate);
  return `${meta.symbol}${converted.toLocaleString('en-US')}`;
}

export function formatRange(
  minUsd: number,
  maxUsd: number,
  currency: CurrencyCode = 'USD'
): string {
  return `${formatMoney(minUsd, currency)} – ${formatMoney(maxUsd, currency)}`;
}
