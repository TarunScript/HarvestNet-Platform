/**
 * DIY Soil Test rule bands — Addendum Section 20.3.
 *
 * Maps farmer DIY observations to the same fields the rules engine
 * already consumes (ph_level, organic_carbon_percentage,
 * texture_classification, drainage_class).
 *
 * Every one of these is an explicit banding rule, not an LLM guess —
 * identical discipline to N1's NDVI/pH bands in Section 4.2.
 *
 * These rules are ADDED to the rules engine, not forked into a
 * second engine (Addendum Section 20.1).
 *
 * @see Addendum Section 20.3 — DIY rule bands
 * @see Section 4.2           — Same discipline as N1
 * @see Section 6             — Data Integrity Rule
 */

import type { ObservedInputs, SoilMetrics } from '@harvestnet/schemas';

export type DrainageClass = 'fast' | 'moderate' | 'slow';

export interface DIYSoilMetrics extends SoilMetrics {
  drainage_class: DrainageClass;
}

export interface DIYRuleResult {
  soil_metrics: DIYSoilMetrics;
  fired_rules: string[];
  soil_amendments: string[];
  suitable_crops: string[];
}

// ══════════════════════════════════════════════════════════════
// Rule Band 1: Jar test ratios → texture_classification
// USDA texture triangle classes (Addendum Section 20.3)
// ══════════════════════════════════════════════════════════════

/**
 * Map jar test sand/silt/clay ratios to USDA texture triangle class.
 * Same classification the main rules engine branches on (Section 4.2).
 *
 * Source: Farmer observation — jar test.
 * Rule: Sand:silt:clay proportions mapped to standard USDA texture
 *        triangle classes.
 */
export function classifyTextureFromJarTest(
  sand_pct: number,
  silt_pct: number,
  clay_pct: number
): string {
  if (clay_pct >= 40) return 'Clay';
  if (sand_pct >= 85) return 'Sand';
  if (clay_pct >= 27 && sand_pct <= 52) return 'Clay Loam';
  if (clay_pct >= 20 && sand_pct >= 45) return 'Sandy Clay Loam';
  if (sand_pct >= 70) return 'Sandy Loam';
  if (clay_pct < 12 && sand_pct < 50) return 'Silt Loam';
  return 'Loam';
}

// ══════════════════════════════════════════════════════════════
// Rule Band 2: pH strip colour → ph_level
// Colour-chart band midpoint (Addendum Section 20.3)
// ══════════════════════════════════════════════════════════════

/**
 * Map pH strip colour band to pH level midpoint.
 *
 * Source: Farmer observation — pH strip colour match.
 * Rule: Colour-chart band midpoint (e.g. "orange" → pH 6.0–6.5).
 */
const PH_COLOUR_BANDS: Record<string, { min: number; max: number; midpoint: number }> = {
  'dark_red':    { min: 3.0, max: 4.0, midpoint: 3.5 },
  'red':         { min: 4.0, max: 5.0, midpoint: 4.5 },
  'orange_red':  { min: 5.0, max: 5.5, midpoint: 5.25 },
  'orange':      { min: 5.5, max: 6.5, midpoint: 6.0 },
  'yellow':      { min: 6.0, max: 6.5, midpoint: 6.25 },
  'yellow_green': { min: 6.5, max: 7.0, midpoint: 6.75 },
  'light_green': { min: 7.0, max: 7.5, midpoint: 7.25 },
  'green':       { min: 7.0, max: 8.0, midpoint: 7.5 },
  'dark_green':  { min: 8.0, max: 8.5, midpoint: 8.25 },
  'blue_green':  { min: 8.5, max: 9.0, midpoint: 8.75 },
  'blue':        { min: 9.0, max: 10.0, midpoint: 9.5 },
};

export function phFromColourBand(colour_band: string): number {
  const band = PH_COLOUR_BANDS[colour_band.toLowerCase().replace(/\s+/g, '_')];
  if (band) return band.midpoint;
  // Default to neutral if unrecognized
  return 7.0;
}

// ══════════════════════════════════════════════════════════════
// Rule Band 3: Soil colour / OM chart → organic_carbon_percentage
// Addendum Section 20.3
// ══════════════════════════════════════════════════════════════

/**
 * Map soil colour / organic matter chart band to organic carbon %.
 *
 * Source: Farmer observation — soil colour / OM chart.
 * Rule: Darker soil bands → higher organic-carbon estimate ranges,
 *        calibrated against published soil-colour/OM correlation tables.
 */
const OM_COLOUR_BANDS: Record<string, number> = {
  'very_dark':  3.5,   // Very dark brown/black → high OC
  'dark':       2.5,   // Dark brown → good OC
  'medium_dark': 1.8,
  'medium':     1.2,   // Medium brown → moderate OC
  'light':      0.7,   // Light brown → low OC
  'very_light': 0.3,   // Very light/pale → very low OC
};

export function organicCarbonFromColourBand(colour_band: string): number {
  const oc = OM_COLOUR_BANDS[colour_band.toLowerCase().replace(/\s+/g, '_')];
  return oc ?? 1.0; // Default moderate
}

// ══════════════════════════════════════════════════════════════
// Rule Band 4: Drainage test → drainage_class
// Addendum Section 20.3
// ══════════════════════════════════════════════════════════════

/**
 * Map water absorption time (minutes) to drainage class.
 *
 * Source: Farmer observation — drainage test.
 * Rule: Fast / moderate / slow, used only to adjust crop suitability
 *        ranking, never to override the amendment rules.
 */
export function classifyDrainage(minutes: number): DrainageClass {
  if (minutes <= 5) return 'fast';
  if (minutes <= 20) return 'moderate';
  return 'slow';
}

// ══════════════════════════════════════════════════════════════
// Main DIY evaluation function
// ══════════════════════════════════════════════════════════════

/**
 * Evaluate DIY soil test observations and produce soil metrics +
 * amendment recommendations + suitable crops.
 *
 * Feeds the same rules engine as ISRIC SoilGrids data (Section 20.1).
 */
export function evaluateDIYSoilTest(inputs: ObservedInputs): DIYRuleResult {
  const fired_rules: string[] = [];
  const soil_amendments: string[] = [];
  const suitable_crops: string[] = [];

  // ── Derive texture ──────────────────────────────────────────
  let texture = 'Loam'; // default
  if (inputs.jar_test_ratio) {
    const { sand_pct, silt_pct, clay_pct } = inputs.jar_test_ratio;
    texture = classifyTextureFromJarTest(sand_pct, silt_pct, clay_pct);
    fired_rules.push(`diy_jar_test_${texture.toLowerCase().replace(/\s+/g, '_')}`);
  }

  // ── Derive pH ──────────────────────────────────────────────
  let ph = 7.0;
  if (inputs.ph_strip_color_band) {
    ph = phFromColourBand(inputs.ph_strip_color_band);
    fired_rules.push(`diy_ph_strip_${inputs.ph_strip_color_band.toLowerCase().replace(/\s+/g, '_')}`);
  }

  // ── Derive organic carbon ──────────────────────────────────
  let oc = 1.0;
  if (inputs.soil_color_om_band) {
    oc = organicCarbonFromColourBand(inputs.soil_color_om_band);
    fired_rules.push(`diy_om_band_${inputs.soil_color_om_band.toLowerCase().replace(/\s+/g, '_')}`);
  }

  // ── Derive drainage class ──────────────────────────────────
  let drainage: DrainageClass = 'moderate';
  if (inputs.drainage_test_minutes != null) {
    drainage = classifyDrainage(inputs.drainage_test_minutes);
    fired_rules.push(`diy_drainage_${drainage}`);
  }

  // ── Apply the same soil rules as the main engine ───────────
  // pH rules (Section 4.2, identical to soil-rules.ts)
  if (ph < 5.5) {
    soil_amendments.push('Lime (to raise pH)');
    fired_rules.push('ph_low_lime');
    suitable_crops.push('Millet', 'Sorghum', 'Potato');
  } else if (ph > 8.0) {
    soil_amendments.push('Gypsum (to lower pH)');
    fired_rules.push('ph_high_gypsum');
    suitable_crops.push('Barley', 'Cotton', 'Date Palm');
  } else {
    fired_rules.push('ph_normal');
    suitable_crops.push('Wheat', 'Maize', 'Rice', 'Soybean');
  }

  // OC rules
  if (oc < 0.5) {
    soil_amendments.push('Compost / FYM (to build organic carbon)');
    fired_rules.push('oc_low_compost');
    suitable_crops.push('Pigeon Pea', 'Chickpea'); // legume rotation
  } else if (oc < 1.0) {
    soil_amendments.push('Green manure cover crop recommended');
    fired_rules.push('oc_moderate_green_manure');
  } else {
    fired_rules.push('oc_adequate');
  }

  // Drainage adjustment (adjusts suitability only, never overrides amendments)
  if (drainage === 'slow') {
    suitable_crops.push('Rice'); // Water-tolerant
    fired_rules.push('drainage_slow_water_tolerant');
  } else if (drainage === 'fast') {
    suitable_crops.push('Groundnut', 'Pearl Millet');
    fired_rules.push('drainage_fast_drought_tolerant');
  }

  // Deduplicate suitable crops
  const uniqueCrops = [...new Set(suitable_crops)];

  return {
    soil_metrics: {
      ph_level: parseFloat(ph.toFixed(1)),
      organic_carbon_percentage: parseFloat(oc.toFixed(2)),
      texture_classification: texture,
      drainage_class: drainage,
    },
    fired_rules,
    soil_amendments,
    suitable_crops: uniqueCrops,
  };
}
