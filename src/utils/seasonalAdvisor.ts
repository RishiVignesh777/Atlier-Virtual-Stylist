import { SeasonalTransitionGuide, StylistItemAnalysis } from '../types/stylist';

/**
 * Returns the AI-provided seasonal transition guide or derives one based on
 * the garment's category, fabric weight/texture, silhouette, and dominant color.
 */
export function getSeasonalTransitionGuide(analysis: StylistItemAnalysis): SeasonalTransitionGuide {
  if (analysis.seasonalGuide && analysis.seasonalGuide.strategies?.length === 4) {
    return analysis.seasonalGuide;
  }

  const cat = (analysis.category || '').toLowerCase();
  const mat = (analysis.materialTexture || '').toLowerCase();
  const sil = (analysis.silhouetteAndCut || '').toLowerCase();
  const name = (analysis.name || '').toLowerCase();
  const dominantColor =
    analysis.primaryColors.find((c) => c.role === 'Dominant')?.name ||
    analysis.primaryColors[0]?.name ||
    'the hero hue';

  const isOuterwear =
    cat.includes('jacket') ||
    cat.includes('blazer') ||
    cat.includes('coat') ||
    name.includes('blazer') ||
    name.includes('jacket');
  const isSkirtOrDress =
    cat.includes('skirt') || cat.includes('dress') || name.includes('skirt') || name.includes('dress');
  const isHeavyFabric =
    mat.includes('velvet') ||
    mat.includes('wool') ||
    mat.includes('tweed') ||
    mat.includes('leather') ||
    mat.includes('suede') ||
    mat.includes('cashmere') ||
    mat.includes('heavy');
  const isPleatedOrFlowy =
    sil.includes('pleat') || sil.includes('a-line') || sil.includes('fluid') || sil.includes('drape');

  if (isOuterwear) {
    return {
      wearabilitySummary: isHeavyFabric
        ? `Because ${analysis.name} features a structured, insulating weight, treat it as a top layer in transitional months and a sculpted mid-layer under roomier wool overcoats in deep winter.`
        : `Adapt ${analysis.name} year-round by toggling base layers from airy tanks in warm weather to fine-gauge merino knits and tailored overcoats when temperatures drop.`,
      strategies: [
        {
          season: 'Spring',
          tempRange: '55°F – 70°F / 13°C – 21°C',
          moodTitle: 'Breezy Transitional Polish',
          layeringFormula: {
            baseLayer: 'Crisp striped cotton poplin shirt or ribbed scoop tank',
            midLayer: 'Optional lightweight silk scarf knotted at the collar',
            outerLayer: `${analysis.name} worn unbuttoned with cuffs rolled once`,
          },
          keyFabrics: ['Cotton poplin', 'Lightweight linen-blend', 'Smooth satin'],
          footwearAndLegwear: 'Bare ankles with suede loafers or low-profile white leather sneakers',
          layeringTechnique:
            'Drape over the shoulders on sunny afternoons and slip on fully when evening breezes kick up; keep shirt cuffs peaking 0.5" beyond pushed-up sleeves.',
          colorShiftNote: `Soften ${dominantColor} with crisp chalk white, ecru, and washed chambray blues.`,
        },
        {
          season: 'Summer',
          tempRange: '72°F – 88°F / 22°C – 31°C',
          moodTitle: 'Air-Conditioned Evening Armor',
          layeringFormula: {
            baseLayer: 'Breathable linen bandeau, silk camisole, or airy cotton tee',
            midLayer: 'Bare skin & minimal collar jewelry to maximize airflow',
            outerLayer: `${analysis.name} draped loosely over shoulders for indoor AC or sunset dining`,
          },
          keyFabrics: ['Open-weave linen', 'Mulberry silk', 'Slub organic cotton'],
          footwearAndLegwear: 'Strappy leather flat sandals or sleek minimalist mules',
          layeringTechnique:
            'Avoid buttoning or stacking layers underneath; wear strictly as an editorial drape layer for temperature shifts between outdoor heat and chilly restaurants.',
          colorShiftNote: `Lift ${dominantColor} with bright bone white, warm sand, and brushed gold accents.`,
        },
        {
          season: 'Autumn',
          tempRange: '48°F – 65°F / 9°C – 18°C',
          moodTitle: 'Textural Depth & Warmth',
          layeringFormula: {
            baseLayer: 'Fine-gauge fitted turtleneck in merino wool or modal',
            midLayer: 'Contrast leather belt cinching the waistline lightly',
            outerLayer: `${analysis.name} buttoned once for a defined hourglass silhouette`,
          },
          keyFabrics: ['Fine merino knit', 'Brushed suede', 'Mid-weight raw denim'],
          footwearAndLegwear: 'Ankle chelsea boots or polished walnut penny loafers with sheer ribbed socks',
          layeringTechnique:
            'Pair smooth fine knits underneath to keep armholes comfortable, then contrast the jacket texture against matte wool trousers or vintage-wash denim.',
          colorShiftNote: `Deepen ${dominantColor} with cognac leather, espresso brown, and antique brass tones.`,
        },
        {
          season: 'Winter',
          tempRange: '25°F – 45°F / -4°C – 7°C',
          moodTitle: 'Sculpted Mid-Layer Tailoring',
          layeringFormula: {
            baseLayer: 'Thermal silk or cashmere mock-neck bodysuit',
            midLayer: `${analysis.name} worn buttoned to anchor the core silhouette`,
            outerLayer: 'Oversized double-faced wool or down-lined maxi overcoat',
          },
          keyFabrics: ['Heavy boiled wool', 'Cashmere', 'Thermal silk base'],
          footwearAndLegwear: 'Insulated leather knee-high boots or lug-sole boots with wool-blend trousers',
          layeringTechnique:
            'Treat the piece as your interior suit layer beneath a drop-shoulder winter coat so structured shoulders sit cleanly without armhole bunching.',
          colorShiftNote: `Ground ${dominantColor} with charcoal slate, obsidian black, and winter ivory.`,
        },
      ],
    };
  }

  if (isSkirtOrDress) {
    return {
      wearabilitySummary: isPleatedOrFlowy
        ? `The fluid movement of ${analysis.name} transitions effortlessly across all four climates when anchored with seasonal footwear weights and smart waist-defining top layers.`
        : `Balance the silhouette of ${analysis.name} year-round by varying base knit thickness, legwear opacity, and outerwear crop lengths.`,
      strategies: [
        {
          season: 'Spring',
          tempRange: '55°F – 72°F / 13°C – 22°C',
          moodTitle: 'Airy Movement & Crisp Layers',
          layeringFormula: {
            baseLayer: 'Fitted white ribbed tank or tucked poplin button-down',
            midLayer: 'Lightweight cashmere cardigan knotted over the shoulders',
            outerLayer: 'Classic cropped trench coat or washed utility jacket',
          },
          keyFabrics: ['Cotton poplin', 'Combed cotton knit', 'Gabardine twill'],
          footwearAndLegwear: 'Bare legs with pointed ballet flats, white sneakers, or low-heel slingbacks',
          layeringTechnique:
            'Keep outer layers cropped at the high waist or worn open so the vertical drape of the garment stays legible while protecting against spring gusts.',
          colorShiftNote: `Refresh ${dominantColor} with oatmeal cream, pale sage, and soft tan leather.`,
        },
        {
          season: 'Summer',
          tempRange: '74°F – 92°F / 23°C – 33°C',
          moodTitle: 'Effortless Breathable Ease',
          layeringFormula: {
            baseLayer: 'Sleeveless linen shell, ribbed halter, or silk bias camisole',
            midLayer: 'Open-weave crochet or sheer silk shrug (optional for shade)',
            outerLayer: 'No heavy outerwear — use woven raffia tote & sunglasses as finish',
          },
          keyFabrics: ['Breathable linen', 'Silk habotai', 'Mercerized cotton'],
          footwearAndLegwear: 'Strappy flat leather sandals, espadrilles, or minimalist slides',
          layeringTechnique:
            'Tuck airy tops cleanly into the waistband to preserve airflow around the hem and emphasize vertical leg length without adding heat-trapping layers.',
          colorShiftNote: `Brighten ${dominantColor} with crisp optic white, natural raffia, and sunlit amber gold.`,
        },
        {
          season: 'Autumn',
          tempRange: '48°F – 64°F / 9°C – 18°C',
          moodTitle: 'Cozy Knit & Suede Balance',
          layeringFormula: {
            baseLayer: 'Long-sleeve fitted cotton tee or silky mock-neck layer',
            midLayer: 'Relaxed crew sweater French-tucked to define the waist',
            outerLayer: 'Cropped leather moto jacket or tailored wool blazer',
          },
          keyFabrics: ['Merino wool', 'Supple lambskin', 'Brushed suede'],
          footwearAndLegwear: 'Sheer taupe tights (if cool) with almond suede ankle boots or chunky loafers',
          layeringTechnique:
            'Half-tuck the front hem of a mid-weight sweater so the waist break stays visible while blocking cooler autumn breezes.',
          colorShiftNote: `Echo warmth in ${dominantColor} using camel wool, cognac saddle leather, and tortoiseshell.`,
        },
        {
          season: 'Winter',
          tempRange: '25°F – 45°F / -4°C – 7°C',
          moodTitle: 'Insulated Drape Architecture',
          layeringFormula: {
            baseLayer: 'Hidden fleece-lined thermal tights + sleek heat-tech bodysuit',
            midLayer: 'Lofty cashmere turtleneck belted subtly at the waist',
            outerLayer: 'Long tailored wool overcoat ending at or slightly past the hem',
          },
          keyFabrics: ['Thermal knit tights', 'Brushed cashmere', 'Double-faced wool'],
          footwearAndLegwear: 'Tall fitted leather boots tucked seamlessly beneath the hem (zero gap)',
          layeringTechnique:
            'Slip high-rise thermal tights invisibly underneath so the exterior fabric keeps its delicate drape while knee-high boots eliminate cold wind gaps.',
          colorShiftNote: `Anchor ${dominantColor} against espresso brown, deep charcoal, and polished brass hardware.`,
        },
      ],
    };
  }

  return {
    wearabilitySummary: `Maximize wear for ${analysis.name} year-round by pairing its signature texture with breathable natural fibers in warm months and thermal base layers beneath tailored outerwear in winter.`,
    strategies: [
      {
        season: 'Spring',
        tempRange: '55°F – 70°F / 13°C – 21°C',
        moodTitle: 'Fresh Transitional Layering',
        layeringFormula: {
          baseLayer: 'Crisp cotton tee or lightweight poplin shirting',
          midLayer: 'Breathable open-front cardigan or vest',
          outerLayer: 'Unlined trench coat or lightweight denim jacket',
        },
        keyFabrics: ['Cotton poplin', 'Linen-cotton blend', 'Light twill'],
        footwearAndLegwear: 'White minimalist sneakers, loafers, or low block-heel mules',
        layeringTechnique:
          'Rely on removable mid-layers that can drape neatly over your shoulders or fit into a canvas tote during midday temperature swings.',
        colorShiftNote: `Pair ${dominantColor} with light neutrals like ivory, stone, and soft camel.`,
      },
      {
        season: 'Summer',
        tempRange: '72°F – 90°F / 22°C – 32°C',
        moodTitle: 'Lightened Minimalist Edit',
        layeringFormula: {
          baseLayer: 'Breathable organic cotton or linen sleeveless piece',
          midLayer: 'Lightweight unbuttoned overshirt only when indoors',
          outerLayer: 'Skip structured coats; anchor with structured eyewear and bag',
        },
        keyFabrics: ['Pure linen', 'Cotton voile', 'Lightweight silk'],
        footwearAndLegwear: 'Open leather sandals, woven slides, or canvas espadrilles',
        layeringTechnique:
          'Limit layering to one crisp outer accent to retain visual interest without trapping heat; roll sleeves loosely above the elbow.',
        colorShiftNote: `Energize ${dominantColor} with optic white, warm sand, and luminous metallic accents.`,
      },
      {
        season: 'Autumn',
        tempRange: '48°F – 64°F / 9°C – 18°C',
        moodTitle: 'Tactile Contrast & Structure',
        layeringFormula: {
          baseLayer: 'Fine ribbed long-sleeve tee or silk blouse',
          midLayer: 'Chunky cable-knit cardigan or tailored blazer',
          outerLayer: 'Suede jacket or mid-weight belted wool trench',
        },
        keyFabrics: ['Brushed suede', 'Merino knit', 'Mid-weight wool'],
        footwearAndLegwear: 'Suede ankle boots, polished leather loafers, or textured crew socks',
        layeringTechnique:
          'Create rich depth by stepping from smooth base layers to plush textured mid-layers, letting collars and cuffs peek out intentionally.',
        colorShiftNote: `Harmonize ${dominantColor} with chestnut brown, olive moss, and warm amber.`,
      },
      {
        season: 'Winter',
        tempRange: '25°F – 45°F / -4°C – 7°C',
        moodTitle: 'Thermal Precision Layering',
        layeringFormula: {
          baseLayer: 'Ultra-thin thermal knit or silk blend foundation layer',
          midLayer: 'Lofty cashmere sweater or quilted vest liner',
          outerLayer: 'Full-length double-faced wool coat with wrapped scarf',
        },
        keyFabrics: ['Heavy wool', 'Cashmere', 'Thermal jersey'],
        footwearAndLegwear: 'Insulated leather boots and wool-blend ribbed socks',
        layeringTechnique:
          'Keep inner layers slim and fitted close to the body so heat stays locked in while your outer coat silhouette stays crisp and uncluttered.',
        colorShiftNote: `Anchor ${dominantColor} with obsidian black, slate grey, and winter ecru.`,
      },
    ],
  };
}
