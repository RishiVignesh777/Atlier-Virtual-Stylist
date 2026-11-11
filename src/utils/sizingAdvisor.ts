import { StylistItemAnalysis } from '../types/stylist';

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

/**
 * Deduces standard garment sizing tips based on the identified fabric type
 * and silhouette characteristics from the initial analysis.
 */
export function getGarmentSizingGuide(analysis: StylistItemAnalysis): GarmentSizingGuide {
  if (analysis.sizingGuide) {
    return analysis.sizingGuide;
  }

  const mat = (analysis.materialTexture || '').toLowerCase();
  const sil = (analysis.silhouetteAndCut || '').toLowerCase();
  const cat = (analysis.category || '').toLowerCase();
  const name = (analysis.name || '').toLowerCase();

  // Detect stretch properties from fabric type
  let stretchFactor: GarmentSizingGuide['stretchFactor'] = 'Rigid / Non-Stretch (0% Give)';
  let isKnit = mat.includes('knit') || mat.includes('ribbed') || mat.includes('jersey') || mat.includes('sweater');
  let hasSpandex = mat.includes('spandex') || mat.includes('elastane') || mat.includes('stretch');
  let isVelvet = mat.includes('velvet') || mat.includes('pile');
  let isGeorgette = mat.includes('georgette') || mat.includes('chiffon') || mat.includes('crepe') || mat.includes('silk');
  let isDenim = mat.includes('denim') || mat.includes('twill');
  let isLeather = mat.includes('leather') || mat.includes('lambskin') || mat.includes('suede');
  let isTailoredWool = mat.includes('wool') || mat.includes('cashmere') || mat.includes('tweed');

  if (isKnit) {
    stretchFactor = 'High Elasticity / Ribbed Knit (10%+)';
  } else if (hasSpandex) {
    stretchFactor = 'Moderate Stretch (3-5% Elastane)';
  } else if (isDenim || isTailoredWool) {
    stretchFactor = 'Low / Mechanical Give (1-2%)';
  } else {
    stretchFactor = 'Rigid / Non-Stretch (0% Give)';
  }

  // Detect silhouette features
  let isAlineOrPleated = sil.includes('a-line') || sil.includes('pleat') || sil.includes('flared') || sil.includes('flowy') || sil.includes('full skirt');
  let isHighWaisted = sil.includes('high-waist') || sil.includes('high rise') || sil.includes('high-rise');
  let isBlazerOrJacket = cat.includes('jacket') || cat.includes('blazer') || cat.includes('coat') || name.includes('blazer');
  let isStructured = sil.includes('structured') || sil.includes('tailored') || sil.includes('fitted') || sil.includes('nipped');
  let isOversized = sil.includes('oversized') || sil.includes('relaxed') || sil.includes('slouchy');

  // Determine fit tendency
  let fitTendency: GarmentSizingGuide['fitTendency'] = 'True to Size';
  if (isBlazerOrJacket && isStructured && !isKnit) {
    fitTendency = 'Size Up If Between Sizes';
  } else if (isAlineOrPleated && isHighWaisted) {
    fitTendency = 'Forgiving / Flowy Fit';
  } else if (isOversized) {
    fitTendency = 'Size Down For Tailored Fit';
  } else if (stretchFactor === 'Rigid / Non-Stretch (0% Give)') {
    fitTendency = 'Size Up If Between Sizes';
  }

  // Determine measurement anchor
  let primaryMeasurementAnchor = 'Natural High Waist';
  let silhouetteFitProfile = 'Balanced Fluid Cut';
  let fabricBehavior = 'Standard woven fabric with natural drape.';
  let tailoringNotes = 'Standard hem and seam adjustments applicable.';
  const sizingTips: string[] = [];

  if (cat.includes('skirt') || isAlineOrPleated) {
    primaryMeasurementAnchor = isHighWaisted ? 'Natural High Waist (Narrowest Point)' : 'Natural Waist & High Hip';
    silhouetteFitProfile = isAlineOrPleated
      ? 'A-Line / Free Hip Silhouette (Hips and thighs are completely unconstrained)'
      : 'Fitted Straight / Column Profile';
    fabricBehavior = isGeorgette
      ? 'Fluid non-stretch georgette with vertical accordion memory; flows gracefully without clinging.'
      : 'Woven fabric with structured drape.';
    tailoringNotes =
      'Hemming pleated skirts requires specialized micro-hemming to preserve heat-set pleat tension; always measure drop length while wearing intended footwear heel heights.';

    sizingTips.push(
      'Prioritize your natural high waist measurement above all else — hip circumference is irrelevant due to the free-falling volume.',
      isGeorgette || stretchFactor.includes('Rigid')
        ? 'Because the fabric has zero stretch at the fixed waistband, ensure 0.5"–1" breathing ease or opt for elastic smocked waist models.'
        : 'Fabric conforms naturally around the midsection with gentle mechanical give.',
      'For midi lengths, taller frames (5\'8"+) can wear lower on the hips, while petite frames (under 5\'4") should anchor high to keep hemlines at the most flattering mid-calf break point.'
    );
  } else if (isBlazerOrJacket) {
    primaryMeasurementAnchor = 'Shoulder Point-to-Point & Chest Apex';
    silhouetteFitProfile = isStructured
      ? 'Structured Sartorial Tailoring (Shoulder pads with contoured waist)'
      : 'Relaxed Dropped Shoulder Silhouette';
    fabricBehavior = isVelvet
      ? 'Heavy cotton/silk velvet pile with zero stretch and structured canvas interior; holds its architectural shape rigidly.'
      : 'Tailored suiting with structured interlinings.';
    tailoringNotes =
      'Altering shoulders on a tailored jacket is complex and expensive. Always ensure shoulder seams sit flush with your acromion bone; waist suppression and sleeve hems are easy tailoring alterations.';

    sizingTips.push(
      'Fit the jacket strictly by the shoulders first: the shoulder seam should align flush with the natural edge of your clavicle bone without extending over.',
      'Check button closure over your target under-layer (e.g., silk camisole vs. chunky cable-knit) to ensure zero lapel gaping or horizontal tension pull.',
      'Sleeve length rule: with arms relaxed at your sides, the jacket cuff should break 0.5" above the wrist bone to expose your shirt cuff or gold timepiece.'
    );
  } else if (cat.includes('trouser') || cat.includes('pant') || cat.includes('denim')) {
    primaryMeasurementAnchor = 'True Waist & High Hip Rise';
    silhouetteFitProfile = 'Straight / Wide Leg Tailored';
    fabricBehavior = 'Woven fabric with mechanical seat resistance.';
    tailoringNotes = 'Take hem measurements with the specific shoes (flats vs 3" heels) planned for this cut.';

    sizingTips.push(
      'Fit to the widest part of your pelvic curve: waistbands can easily be taken in by a tailor, but tight hips/crotch cannot be expanded.',
      stretchFactor.includes('Rigid')
        ? 'Rigid 100% cotton denim will relax up to 0.5 size with body heat and wear, so initial fit should feel comfortably snug.'
        : 'Expect shape retention throughout the day with built-in recovery fibers.',
      'Ensure the rise allows comfortable sitting without front-crotch pulling or back-waist gap.'
    );
  } else {
    primaryMeasurementAnchor = 'Bust / Chest & Across-Shoulder';
    silhouetteFitProfile = isStructured ? 'Fitted Tailored Cut' : 'Fluid Draped Cut';
    fabricBehavior = 'Light-to-medium weight textile with standard drape.';
    tailoringNotes = 'Ensure underarm armhole depth provides full range of arm mobility.';

    sizingTips.push(
      'Take chest/bust measurement across the fullest point wearing your everyday foundation undergarment.',
      'If between sizes in rigid woven fabrics with zero elastane, size up to preserve fluid drape and avoid seam stress.',
      'Check armhole and sleeve circumference if layering over base shirts or blouses.'
    );
  }

  return {
    fitTendency,
    stretchFactor,
    primaryMeasurementAnchor,
    silhouetteFitProfile,
    fabricBehavior,
    tailoringNotes,
    sizingTips,
  };
}
