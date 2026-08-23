/**
 * Crop selector — combines all fired rules to produce a
 * RecommendationCandidate.
 *
 * Section 4.2 — N1 spec, Rules Engine (L2a).
 *
 * This is the aggregation layer: it takes the outputs of
 * ndvi-rules, soil-rules, and weather-rules and selects:
 *   - recommended_primary_crop
 *   - companion_intercrop (or null)
 *   - tillage_practice
 *
 * Crop selection uses a scoring approach:
 *   1. Start with a base crop pool
 *   2. Boost scores for crops matching favoured_crop_families
 *   3. Penalize crops in avoid_crop_families
 *   4. Penalize crops already in crop_history (rotation principle)
 *   5. Pick the highest-scoring crop
 *
 * Source: Derived — L2a rules engine output (Section 6).
 *
 * @see Section 4.2 — Rules Engine
 * @see Section 5   — RecommendationCandidate schema
 */

import type { CanopyStress, RecommendationCandidate } from '@harvestnet/schemas';

/**
 * Crop database — agronomic properties used for rule-based selection.
 * Each crop has known tolerances/preferences derived from standard
 * agronomic references (not invented).
 */
interface CropEntry {
  name: string;
  families: string[];      // Tags for matching rule outputs
  companion: string | null; // Known intercrop partner
  waterNeed: 'low' | 'moderate' | 'high';
}

const CROP_DATABASE: CropEntry[] = [
  { name: 'Pearl Millet (Bajra)',    families: ['millet', 'drought-tolerant'],    companion: 'Cowpea',      waterNeed: 'low' },
  { name: 'Finger Millet (Ragi)',    families: ['millet', 'drought-tolerant'],    companion: 'Groundnut',   waterNeed: 'low' },
  { name: 'Sorghum (Jowar)',         families: ['sorghum', 'drought-tolerant'],   companion: 'Pigeon Pea',  waterNeed: 'low' },
  { name: 'Chickpea (Chana)',        families: ['chickpea', 'legume'],            companion: 'Wheat',       waterNeed: 'low' },
  { name: 'Groundnut',              families: ['groundnut', 'legume'],           companion: 'Sunflower',   waterNeed: 'low' },
  { name: 'Wheat',                  families: ['wheat'],                         companion: 'Mustard',     waterNeed: 'moderate' },
  { name: 'Maize',                  families: ['maize'],                         companion: 'Bean',        waterNeed: 'moderate' },
  { name: 'Soybean',               families: ['soybean', 'legume'],             companion: 'Maize',       waterNeed: 'moderate' },
  { name: 'Cotton',                 families: ['cotton'],                        companion: 'Groundnut',   waterNeed: 'moderate' },
  { name: 'Mustard',               families: ['mustard'],                       companion: 'Wheat',       waterNeed: 'moderate' },
  { name: 'Rice (Paddy)',           families: ['rice'],                          companion: null,          waterNeed: 'high' },
  { name: 'Sugarcane',             families: ['sugarcane'],                     companion: null,          waterNeed: 'high' },
  { name: 'Jute',                  families: ['jute'],                          companion: null,          waterNeed: 'high' },
  { name: 'Potato',                families: ['potato'],                        companion: 'Maize',       waterNeed: 'moderate' },
  { name: 'Barley',                families: ['barley'],                        companion: 'Chickpea',    waterNeed: 'moderate' },
  { name: 'Pigeon Pea (Tur)',       families: ['legume'],                        companion: 'Sorghum',     waterNeed: 'low' },
];

/**
 * Select tillage practice based on soil texture and canopy stress.
 * Derived from standard agronomic principles, not invented (Section 6).
 */
function selectTillage(texture: string, canopy_stress: CanopyStress): string {
  if (texture === 'Clay' || texture === 'Clay Loam') {
    return 'Reduced tillage (heavy soil — minimize compaction)';
  }
  if (texture === 'Sand' || texture === 'Sandy Loam') {
    return 'Mulch tillage (light soil — conserve moisture)';
  }
  if (canopy_stress === 'High') {
    return 'Conservation tillage (stressed canopy — protect soil cover)';
  }
  return 'Conventional tillage with residue incorporation';
}

export interface CropSelectorInput {
  canopy_stress: CanopyStress;
  soil_amendments: string[];
  fired_rules: string[];
  favoured_crop_families: string[];
  avoid_crop_families: string[];
  crop_history: string[];
  texture_classification: string;
}

/**
 * Select the best primary crop, companion intercrop, and tillage
 * practice given the aggregated rule outputs.
 *
 * Returns a complete RecommendationCandidate (Section 5).
 */
export function selectCrop(input: CropSelectorInput): RecommendationCandidate {
  const {
    canopy_stress,
    soil_amendments,
    fired_rules,
    favoured_crop_families,
    avoid_crop_families,
    crop_history,
    texture_classification,
  } = input;

  // Score each crop
  const scores = CROP_DATABASE.map((crop) => {
    let score = 50; // base score

    // Boost if crop matches any favoured family
    for (const fam of favoured_crop_families) {
      if (crop.families.includes(fam)) {
        score += 20;
      }
    }

    // Penalize if crop is in avoided families
    for (const fam of avoid_crop_families) {
      if (crop.families.includes(fam)) {
        score -= 30;
      }
    }

    // Penalize if crop was recently grown (rotation principle)
    const lowerName = crop.name.toLowerCase();
    for (const hist of crop_history) {
      if (lowerName.includes(hist.toLowerCase()) || hist.toLowerCase().includes(lowerName.split(' ')[0]!.toLowerCase())) {
        score -= 15;
      }
    }

    // Boost legumes when organic carbon is low (compost rule fired)
    if (fired_rules.includes('oc_low_compost') && crop.families.includes('legume')) {
      score += 15;
    }

    // Under high canopy stress, prefer fast-growing resilient crops
    if (canopy_stress === 'High' && (crop.families.includes('millet') || crop.families.includes('sorghum'))) {
      score += 10;
    }

    return { crop, score };
  });

  // Sort by score descending
  scores.sort((a, b) => b.score - a.score);

  const best = scores[0]!;
  const primaryCrop = best.crop;

  // Tillage practice
  const tillage_practice = selectTillage(texture_classification, canopy_stress);

  return {
    fired_rules,
    canopy_stress,
    recommended_primary_crop: primaryCrop.name,
    companion_intercrop: primaryCrop.companion,
    tillage_practice,
    soil_amendments,
  };
}
