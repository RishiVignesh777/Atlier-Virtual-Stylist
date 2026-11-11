/**
 * Color harmony utility for calculating fashion-forward Complementary and Analogous palettes.
 */

export interface HarmonyColorSwatch {
  name: string;
  hex: string;
  role: string;
  hueOffset: number;
  description: string;
}

export interface ColorHarmonyPalette {
  type: 'complementary' | 'analogous';
  title: string;
  subtitle: string;
  explanation: string;
  stylingDirective: string;
  colors: HarmonyColorSwatch[];
}

// Convert Hex string to RGB
export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  let clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    clean = clean.split('').map((c) => c + c).join('');
  }
  const num = parseInt(clean, 16);
  if (isNaN(num)) {
    return { r: 179, g: 84, b: 59 }; // fallback terracotta
  }
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

// Convert RGB to HSL (h: 0-360, s: 0-100, l: 0-100)
export function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

// Convert HSL to Hex
export function hslToHex(h: number, s: number, l: number): string {
  h = ((h % 360) + 360) % 360;
  s = Math.max(0, Math.min(100, s)) / 100;
  l = Math.max(0, Math.min(100, l)) / 100;

  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;

  if (h >= 0 && h < 60) {
    r = c;
    g = x;
    b = 0;
  } else if (h >= 60 && h < 120) {
    r = x;
    g = c;
    b = 0;
  } else if (h >= 120 && h < 180) {
    r = 0;
    g = c;
    b = x;
  } else if (h >= 180 && h < 240) {
    r = 0;
    g = x;
    b = c;
  } else if (h >= 240 && h < 300) {
    r = x;
    g = 0;
    b = c;
  } else {
    r = c;
    g = 0;
    b = x;
  }

  const toHex = (val: number) => {
    const hex = Math.round((val + m) * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

// Generates an evocative fashion color name based on HSL coordinates
export function getFashionColorName(h: number, s: number, l: number): string {
  const normH = ((h % 360) + 360) % 360;

  // Check neutrals and extremes first
  if (s < 12) {
    if (l > 85) return 'Alabaster Chalk';
    if (l > 70) return 'Cashmere Oyster';
    if (l > 50) return 'Heather Slate';
    if (l > 30) return 'Charcoal Flint';
    return 'Smoked Obsidian';
  }

  // Hue family descriptors
  if (normH >= 345 || normH < 15) {
    // Red / Crimson
    if (l > 75) return s > 50 ? 'Petal Blush' : 'Powder Rose';
    if (l > 50) return s > 60 ? 'Vermilion Poppy' : 'Vintage Terracotta';
    if (l > 30) return 'Crimson Bordeaux';
    return 'Black Cherry';
  } else if (normH >= 15 && normH < 45) {
    // Orange / Rust / Amber
    if (l > 75) return 'Apricot Cream';
    if (l > 50) return s > 60 ? 'Warm Ochre' : 'Burnt Sienna';
    if (l > 30) return 'Spiced Cognac';
    return 'Deep Chestnut';
  } else if (normH >= 45 && normH < 70) {
    // Yellow / Gold
    if (l > 75) return 'Buttercream Ecru';
    if (l > 50) return s > 60 ? 'Gilded Marigold' : 'Antique Mustard';
    if (l > 30) return 'Raw Umber';
    return 'Bronze Espresso';
  } else if (normH >= 70 && normH < 145) {
    // Olive / Sage / Lime
    if (l > 75) return 'Celadon Sage';
    if (l > 50) return s > 50 ? 'Artichoke Moss' : 'Dusted Olive';
    if (l > 30) return 'Cypress Green';
    return 'Forest Noir';
  } else if (normH >= 145 && normH < 185) {
    // Emerald / Mint / Teal
    if (l > 75) return 'Sea Glass Mint';
    if (l > 50) return s > 50 ? 'Lush Emerald' : 'Jadeite Stone';
    if (l > 30) return 'Deep Pine Teal';
    return 'Midnight Spruce';
  } else if (normH >= 185 && normH < 225) {
    // Cyan / Aqua / Cerulean
    if (l > 75) return 'Glacier Frost';
    if (l > 50) return s > 50 ? 'Aegean Azure' : 'Smoky Petrol';
    if (l > 30) return 'Oceanic Indigo';
    return 'Abyssal Teal';
  } else if (normH >= 225 && normH < 265) {
    // Blue / Navy
    if (l > 75) return 'Chambray Sky';
    if (l > 50) return s > 50 ? 'Cobalt Lapis' : 'Slate Steel';
    if (l > 30) return 'Sartorial Navy';
    return 'Midnight Ink';
  } else if (normH >= 265 && normH < 315) {
    // Violet / Purple / Plum
    if (l > 75) return 'Lilac Haze';
    if (l > 50) return s > 50 ? 'Imperial Violet' : 'Smoky Amethyst';
    if (l > 30) return 'Blackberry Velvet';
    return 'Deep Aubergine';
  } else {
    // Magenta / Rose
    if (l > 75) return 'Pale Peony';
    if (l > 50) return s > 50 ? 'Orchid Fuchsia' : 'Spiced Mauve';
    if (l > 30) return 'Mulberry Wine';
    return 'Plum Noir';
  }
}

/**
 * Computes complementary palette for a base dominant color.
 * Complementary is directly opposite (180°) plus split-complements and tinted neutrals.
 */
export function generateComplementaryPalette(
  dominantHex: string,
  dominantName: string
): ColorHarmonyPalette {
  const rgb = hexToRgb(dominantHex);
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);

  // 1. Dominant Anchor (0°)
  const anchor: HarmonyColorSwatch = {
    name: dominantName || getFashionColorName(hsl.h, hsl.s, hsl.l),
    hex: dominantHex,
    role: 'Hero Anchor',
    hueOffset: 0,
    description: 'Your garment’s dominant chromatic foundation.',
  };

  // 2. Direct Complement (180°)
  const compH = (hsl.h + 180) % 360;
  // Tune saturation and lightness for wearable editorial aesthetics
  const compS = Math.min(Math.max(hsl.s, 42), 68);
  const compL = hsl.l < 45 ? 55 : 42;
  const compHex = hslToHex(compH, compS, compL);
  const directComplement: HarmonyColorSwatch = {
    name: getFashionColorName(compH, compS, compL),
    hex: compHex,
    role: 'Direct Complement (180°)',
    hueOffset: 180,
    description: 'Direct opposite contrast that creates instant visual energy and makes your hero piece pop.',
  };

  // 3. Split-Complement Left (150°)
  const split1H = (hsl.h + 150) % 360;
  const split1S = Math.max(30, hsl.s - 10);
  const split1L = Math.min(Math.max(hsl.l, 38), 62);
  const split1Hex = hslToHex(split1H, split1S, split1L);
  const splitComplement1: HarmonyColorSwatch = {
    name: getFashionColorName(split1H, split1S, split1L),
    hex: split1Hex,
    role: 'Split Complement A (150°)',
    hueOffset: 150,
    description: 'Softened contrast with warm harmonic undertones; ideal for footwear or layering pieces.',
  };

  // 4. Split-Complement Right (210°)
  const split2H = (hsl.h + 210) % 360;
  const split2S = Math.max(32, hsl.s - 8);
  const split2L = Math.min(Math.max(hsl.l, 35), 58);
  const split2Hex = hslToHex(split2H, split2S, split2L);
  const splitComplement2: HarmonyColorSwatch = {
    name: getFashionColorName(split2H, split2S, split2L),
    hex: split2Hex,
    role: 'Split Complement B (210°)',
    hueOffset: 210,
    description: 'Deep counter-balance tone for structured outerwear, handbags, or evening accessories.',
  };

  // 5. Muted Neutral Wash (180° low saturation, high lightness)
  const neutralS = Math.max(14, Math.round(hsl.s * 0.28));
  const neutralL = 84;
  const neutralHex = hslToHex(compH, neutralS, neutralL);
  const complementaryNeutral: HarmonyColorSwatch = {
    name: getFashionColorName(compH, neutralS, neutralL),
    hex: neutralHex,
    role: 'Tinted Foundation Tint',
    hueOffset: 180,
    description: 'A soothing pale tint of the complement to ground tops, knitwear, or background accents.',
  };

  return {
    type: 'complementary',
    title: 'Complementary Color Matrix',
    subtitle: 'Dynamic Contrast & Visual Energy (180° Axis)',
    explanation:
      'Complementary pairings use hues from opposite sides of the color wheel. This creates high chromatic tension, making the dominant garment feel vibrant, intentional, and fashion-forward rather than clashy.',
    stylingDirective:
      'Wear the direct complement as an accent (bag, shoes, statement knit) or frame the hero piece against the tinted foundation wash.',
    colors: [anchor, directComplement, splitComplement1, splitComplement2, complementaryNeutral],
  };
}

/**
 * Computes analogous palette for a base dominant color.
 * Analogous colors sit adjacent (±30° to ±45°) for smooth, elegant gradients.
 */
export function generateAnalogousPalette(
  dominantHex: string,
  dominantName: string
): ColorHarmonyPalette {
  const rgb = hexToRgb(dominantHex);
  const hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);

  // 1. Dominant Anchor (0°)
  const anchor: HarmonyColorSwatch = {
    name: dominantName || getFashionColorName(hsl.h, hsl.s, hsl.l),
    hex: dominantHex,
    role: 'Hero Anchor',
    hueOffset: 0,
    description: 'Your garment’s dominant chromatic foundation.',
  };

  // 2. Warm Adjacent Neighbor (+30°)
  const warmH = (hsl.h + 30) % 360;
  const warmS = Math.min(Math.max(hsl.s, 40), 72);
  const warmL = Math.min(Math.max(hsl.l, 36), 56);
  const warmHex = hslToHex(warmH, warmS, warmL);
  const warmNeighbor: HarmonyColorSwatch = {
    name: getFashionColorName(warmH, warmS, warmL),
    hex: warmHex,
    role: 'Adjacent Warm (+30°)',
    hueOffset: 30,
    description: 'A smooth neighboring warm tone that enriches depth without competing with your hero item.',
  };

  // 3. Cool Adjacent Neighbor (-30°)
  const coolH = ((hsl.h - 30) % 360 + 360) % 360;
  const coolS = Math.min(Math.max(hsl.s, 38), 70);
  const coolL = Math.min(Math.max(hsl.l, 34), 54);
  const coolHex = hslToHex(coolH, coolS, coolL);
  const coolNeighbor: HarmonyColorSwatch = {
    name: getFashionColorName(coolH, coolS, coolL),
    hex: coolHex,
    role: 'Adjacent Cool (-30°)',
    hueOffset: -30,
    description: 'Subtle shift in temperature to create dimensional shading and sophisticated texture layering.',
  };

  // 4. Extended Neighbor Accent (+55°)
  const extH = (hsl.h + 55) % 360;
  const extS = Math.max(35, hsl.s - 6);
  const extL = Math.min(Math.max(hsl.l + 8, 44), 68);
  const extHex = hslToHex(extH, extS, extL);
  const extendedNeighbor: HarmonyColorSwatch = {
    name: getFashionColorName(extH, extS, extL),
    hex: extHex,
    role: 'Extended Harmonic (+55°)',
    hueOffset: 55,
    description: 'A golden bridge shade for fine jewelry, leather hardware, or light silk layering.',
  };

  // 5. Deep Analogous Shadow (-45° low lightness)
  const deepH = ((hsl.h - 45) % 360 + 360) % 360;
  const deepS = Math.min(hsl.s + 10, 65);
  const deepL = Math.max(18, Math.min(28, hsl.l - 20));
  const deepHex = hslToHex(deepH, deepS, deepL);
  const deepShadow: HarmonyColorSwatch = {
    name: getFashionColorName(deepH, deepS, deepL),
    hex: deepHex,
    role: 'Anchoring Shadow (-45°)',
    hueOffset: -45,
    description: 'Rich grounding shadow for footwear, structured coats, or belts to anchor the gradient.',
  };

  return {
    type: 'analogous',
    title: 'Analogous Harmonic Palette',
    subtitle: 'Tone-on-Tone Cohesion & Fluid Gradients (±30°–55° Axis)',
    explanation:
      'Analogous palettes use hues that sit side-by-side on the chromatic wheel. In fashion, this produces seamless, elongated silhouettes and calm luxury aesthetics that feel effortlessly unified.',
    stylingDirective:
      'Blend these shades across varied textures (e.g., ribbed cashmere, brushed suede, smooth silk) for rich tactile depth.',
    colors: [anchor, warmNeighbor, coolNeighbor, extendedNeighbor, deepShadow],
  };
}
