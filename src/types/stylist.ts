export interface ColorSwatch {
  name: string;
  hex: string;
  role: 'Dominant' | 'Accent' | 'Base';
}

export interface GarmentSizingGuide {
  fitTendency:
    | 'True to Size'
    | 'Size Up If Between Sizes'
    | 'Size Down For Tailored Fit'
    | 'Forgiving / Flowy Fit';
  stretchFactor:
    | 'Rigid / Non-Stretch (0% Give)'
    | 'Low / Mechanical Give (1-2%)'
    | 'Moderate Stretch (3-5% Elastane)'
    | 'High Elasticity / Ribbed Knit (10%+)';
  primaryMeasurementAnchor: string;
  silhouetteFitProfile: string;
  fabricBehavior: string;
  tailoringNotes: string;
  sizingTips: string[];
}

export type SeasonName = 'Spring' | 'Summer' | 'Autumn' | 'Winter';

export interface SeasonalLayeringStrategy {
  season: SeasonName;
  tempRange: string;
  moodTitle: string;
  layeringFormula: {
    baseLayer: string;
    midLayer: string;
    outerLayer: string;
  };
  keyFabrics: string[];
  footwearAndLegwear: string;
  layeringTechnique: string;
  colorShiftNote: string;
}

export interface SeasonalTransitionGuide {
  wearabilitySummary: string;
  strategies: SeasonalLayeringStrategy[];
}

export interface StylistItemAnalysis {
  name: string;
  category: string;
  primaryColors: ColorSwatch[];
  styleAesthetic: string;
  silhouetteAndCut: string;
  materialTexture: string;
  whyItsChallenging: string;
  stylingRules: string[];
  sizingGuide?: GarmentSizingGuide;
  seasonalGuide?: SeasonalTransitionGuide;
}

export type PieceRole =
  | 'Hero Piece'
  | 'Top'
  | 'Bottom'
  | 'Outerwear'
  | 'Footwear'
  | 'Bag'
  | 'Jewelry & Accents';

export interface OutfitPiece {
  id: string;
  role: PieceRole;
  name: string;
  description: string;
  color: string;
  hex: string;
  isHeroItem: boolean;
  retailCategory?: string;
  searchTerms?: string;
  priceTier?: 'Affordable / High Street' | 'Contemporary' | 'Luxury / Investment';
}

export interface OutfitOption {
  id: string;
  occasion: 'Casual' | 'Business' | 'Night Out';
  title: string;
  subtitle: string;
  concept: string;
  colorHarmony: string;
  stylingTips: string[];
  pieces: OutfitPiece[];
  flatlayPrompt: string;
  flatlayImageUrl?: string;
  isGeneratingImage?: boolean;
}

export interface StylistResult {
  heroImage: string;
  analysis: StylistItemAnalysis;
  outfits: OutfitOption[];
  timestamp: number;
}

export interface PresetItem {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  image: string;
  description: string;
  result: StylistResult;
}
