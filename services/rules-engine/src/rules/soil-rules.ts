/**
 * Soil chemistry rules — pH, organic carbon, texture.
 * Section 4.2 — N1 spec, Rules Engine (L2a).
 *
 * Deterministic rules:
 *   pH < 5.5 → lime amendment + acid-tolerant crop family (millet)
 *   pH > 8.0 → gypsum amendment + salt-tolerant crop family
 *   organic_carbon_percentage < 0.5% → legume rotation + compost amendment
 *
 * Source: ISRIC SoilGrids REST API → rules applied per Section 4.2.
 * This is NOT an LLM call — purely deterministic.
 *
 * @see Section 4.2 — N1 spec, rule bands
 * @see Section 6   — Data Integrity Rule
 */

export interface SoilRuleResult {
  soil_amendments: string[];
  fired_rules: string[];
  /** Crops to strongly favour based on soil chemistry */
  favoured_crop_families: string[];
  /** Crops to avoid */
  avoid_crop_families: string[];
}

/**
 * Evaluate soil chemistry rules.
 *
 * @param ph_level         Source: ISRIC SoilGrids REST API (Section 6)
 * @param organic_carbon   Source: ISRIC SoilGrids REST API (Section 6)
 * @param texture          Source: ISRIC SoilGrids REST API (Section 6)
 */
export function evaluateSoil(
  ph_level: number,
  organic_carbon: number,
  texture: string
): SoilRuleResult {
  const soil_amendments: string[] = [];
  const fired_rules: string[] = [];
  const favoured_crop_families: string[] = [];
  const avoid_crop_families: string[] = [];

  // ── pH rules (Section 4.2) ──────────────────────────────────
  if (ph_level < 5.5) {
    soil_amendments.push('Lime (to raise pH)');
    fired_rules.push('ph_low_lime');
    favoured_crop_families.push('millet', 'sorghum', 'potato');
    avoid_crop_families.push('wheat', 'barley');
  } else if (ph_level > 8.0) {
    soil_amendments.push('Gypsum (to lower pH)');
    fired_rules.push('ph_high_gypsum');
    favoured_crop_families.push('barley', 'cotton', 'date palm');
    avoid_crop_families.push('blueberry', 'potato');
  } else {
    fired_rules.push('ph_normal');
  }

  // ── Organic carbon rules (Section 4.2) ──────────────────────
  if (organic_carbon < 0.5) {
    soil_amendments.push('Compost / FYM (to build organic carbon)');
    fired_rules.push('oc_low_compost');
    favoured_crop_families.push('legume');
  } else if (organic_carbon < 1.0) {
    soil_amendments.push('Green manure cover crop recommended');
    fired_rules.push('oc_moderate_green_manure');
  } else {
    fired_rules.push('oc_adequate');
  }

  // ── Texture-based tillage hint ──────────────────────────────
  // Heavy clay soils benefit from reduced tillage; sandy soils
  // from mulching to retain moisture. These are standard
  // agronomic practices, not invented facts.
  if (texture === 'Clay' || texture === 'Clay Loam') {
    fired_rules.push('texture_heavy_reduced_tillage');
  } else if (texture === 'Sand' || texture === 'Sandy Loam') {
    fired_rules.push('texture_light_mulch');
  }

  return { soil_amendments, fired_rules, favoured_crop_families, avoid_crop_families };
}
