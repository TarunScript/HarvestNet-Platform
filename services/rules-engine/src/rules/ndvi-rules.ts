/**
 * NDVI → Canopy Stress banding rules.
 * Section 4.2 — N1 spec, Rules Engine (L2a).
 *
 * Deterministic banding formula:
 *   NDVI < 0.3  → canopy_stress = "High"
 *   0.3 – 0.6   → canopy_stress = "Moderate"
 *   > 0.6       → canopy_stress = "Low"
 *
 * Source: Derived field — NDVI banding formula, Section 4.2.
 * This is NOT an LLM call — it is a pure, deterministic function.
 *
 * @see Section 4.2 — N1 spec
 * @see Section 6   — Data Integrity Rule
 */

import type { CanopyStress } from '@harvestnet/schemas';

export interface NDVIRuleResult {
  canopy_stress: CanopyStress;
  fired_rules: string[];
}

/**
 * Evaluate NDVI-based canopy stress.
 *
 * @param sentinel2_ndvi_mean NDVI value from Sentinel-2 (0–1 range).
 *        Source: Google Earth Engine, Sentinel-2 band math (Section 6).
 */
export function evaluateNDVI(sentinel2_ndvi_mean: number): NDVIRuleResult {
  const fired_rules: string[] = [];

  let canopy_stress: CanopyStress;

  if (sentinel2_ndvi_mean < 0.3) {
    canopy_stress = 'High';
    fired_rules.push('ndvi_high_stress');
  } else if (sentinel2_ndvi_mean <= 0.6) {
    canopy_stress = 'Moderate';
    fired_rules.push('ndvi_moderate_stress');
  } else {
    canopy_stress = 'Low';
    fired_rules.push('ndvi_low_stress');
  }

  return { canopy_stress, fired_rules };
}
