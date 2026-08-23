/**
 * Rules Engine — main evaluate() function.
 * Section 4.2 — N1 spec, L2a.
 *
 * Pure function: takes spatial + weather data, returns a
 * RecommendationCandidate deterministically. NO LLM call.
 *
 * Data flow (Section 4.1):
 *   soil_metrics + remote_sensing + weather + crop_history
 *     → NDVI rules → soil rules → weather rules → crop selector
 *     → RecommendationCandidate
 *
 * @see Section 4.2 — N1 spec
 * @see Section 5   — RecommendationCandidate
 * @see Section 6   — Data Integrity Rule
 */

import type { RecommendationCandidate, SoilMetrics, RemoteSensing } from '@harvestnet/schemas';
import { evaluateNDVI } from './rules/ndvi-rules.js';
import { evaluateSoil } from './rules/soil-rules.js';
import { evaluateWeather } from './rules/weather-rules.js';
import { selectCrop } from './rules/crop-selector.js';

export interface RulesEngineInput {
  soil_metrics: SoilMetrics;
  remote_sensing: RemoteSensing;
  weather: {
    avg_rainfall_mm_7d: number;
  };
  crop_history: string[];
}

/**
 * Evaluate all agronomic rules and produce a RecommendationCandidate.
 *
 * This is the single entry point for the rules engine.
 * Every field in the output traces to a named rule/formula (Section 6).
 */
export function evaluate(input: RulesEngineInput): RecommendationCandidate {
  const { soil_metrics, remote_sensing, weather, crop_history } = input;

  // ── Step 1: Evaluate NDVI rules ─────────────────────────────
  const ndviResult = evaluateNDVI(remote_sensing.sentinel2_ndvi_mean);

  // ── Step 2: Evaluate soil chemistry rules ───────────────────
  const soilResult = evaluateSoil(
    soil_metrics.ph_level,
    soil_metrics.organic_carbon_percentage,
    soil_metrics.texture_classification
  );

  // ── Step 3: Evaluate weather/rainfall rules ─────────────────
  const weatherResult = evaluateWeather(weather.avg_rainfall_mm_7d);

  // ── Step 4: Aggregate all rules and select crop ─────────────
  const allFiredRules = [
    ...ndviResult.fired_rules,
    ...soilResult.fired_rules,
    ...weatherResult.fired_rules,
  ];

  const allFavoured = [
    ...soilResult.favoured_crop_families,
    ...weatherResult.favoured_crop_families,
  ];

  const allAvoided = [
    ...soilResult.avoid_crop_families,
    ...weatherResult.avoid_crop_families,
  ];

  const recommendation = selectCrop({
    canopy_stress: ndviResult.canopy_stress,
    soil_amendments: soilResult.soil_amendments,
    fired_rules: allFiredRules,
    favoured_crop_families: allFavoured,
    avoid_crop_families: allAvoided,
    crop_history,
    texture_classification: soil_metrics.texture_classification,
  });

  return recommendation;
}
