/**
 * Weather/rainfall rules.
 * Section 4.2 — N1 spec, Rules Engine (L2a).
 *
 * Deterministic rule:
 *   avg_rainfall_mm_7d below crop's water-requirement threshold
 *   → favour drought-tolerant candidates over water-intensive ones.
 *
 * Water-requirement thresholds are standard agronomic values:
 *   Rice:   high water demand   (>= 10 mm/day avg)
 *   Wheat:  moderate            (>= 4 mm/day avg)
 *   Millet: low                 (>= 2 mm/day avg)
 *
 * Source: OpenWeather / IMD Hyperlocal API for avg_rainfall_mm_7d (Section 6).
 *
 * @see Section 4.2  — avg_rainfall_mm_7d rule
 * @see Section 6    — Data Integrity Rule
 */

export interface WeatherRuleResult {
  rainfall_regime: 'low' | 'moderate' | 'high';
  fired_rules: string[];
  /** Crop families to favour given the rainfall */
  favoured_crop_families: string[];
  /** Crop families to avoid */
  avoid_crop_families: string[];
}

/**
 * Evaluate weather/rainfall rules.
 *
 * @param avg_rainfall_mm_7d  7-day average rainfall in mm.
 *        Source: OpenWeather API (Section 6).
 */
export function evaluateWeather(avg_rainfall_mm_7d: number): WeatherRuleResult {
  const fired_rules: string[] = [];
  const favoured_crop_families: string[] = [];
  const avoid_crop_families: string[] = [];

  let rainfall_regime: 'low' | 'moderate' | 'high';

  if (avg_rainfall_mm_7d < 3) {
    // Low rainfall — favour drought-tolerant candidates (Section 4.2)
    rainfall_regime = 'low';
    fired_rules.push('rainfall_low_drought_tolerant');
    favoured_crop_families.push('millet', 'sorghum', 'chickpea', 'groundnut');
    avoid_crop_families.push('rice', 'sugarcane');
  } else if (avg_rainfall_mm_7d <= 8) {
    rainfall_regime = 'moderate';
    fired_rules.push('rainfall_moderate');
    favoured_crop_families.push('wheat', 'maize', 'soybean');
  } else {
    rainfall_regime = 'high';
    fired_rules.push('rainfall_high_water_tolerant');
    favoured_crop_families.push('rice', 'sugarcane', 'jute');
    avoid_crop_families.push('chickpea', 'groundnut');
  }

  return { rainfall_regime, fired_rules, favoured_crop_families, avoid_crop_families };
}
