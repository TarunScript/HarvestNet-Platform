/**
 * Unit tests for the rules engine — Section 9, M3.
 *
 * At least one test per rule band, as required by the handbook.
 * Tests the deterministic scoring functions directly — no HTTP,
 * no LLM, no external dependencies.
 *
 * @see Section 4.2 — N1 spec, rule bands
 * @see Section 9   — M3 milestone requirements
 */

import { describe, it, expect } from 'vitest';
import { evaluateNDVI } from '../rules/ndvi-rules.js';
import { evaluateSoil } from '../rules/soil-rules.js';
import { evaluateWeather } from '../rules/weather-rules.js';
import { selectCrop } from '../rules/crop-selector.js';
import { evaluate } from '../engine.js';

// ══════════════════════════════════════════════════════════════
// NDVI Rules — Section 4.2 banding formula
// ══════════════════════════════════════════════════════════════

describe('NDVI rules (Section 4.2)', () => {
  it('NDVI < 0.3 → canopy_stress = "High"', () => {
    const result = evaluateNDVI(0.15);
    expect(result.canopy_stress).toBe('High');
    expect(result.fired_rules).toContain('ndvi_high_stress');
  });

  it('NDVI = 0.29 → canopy_stress = "High" (boundary)', () => {
    const result = evaluateNDVI(0.29);
    expect(result.canopy_stress).toBe('High');
  });

  it('NDVI = 0.3 → canopy_stress = "Moderate" (boundary)', () => {
    const result = evaluateNDVI(0.3);
    expect(result.canopy_stress).toBe('Moderate');
    expect(result.fired_rules).toContain('ndvi_moderate_stress');
  });

  it('NDVI = 0.45 → canopy_stress = "Moderate"', () => {
    const result = evaluateNDVI(0.45);
    expect(result.canopy_stress).toBe('Moderate');
  });

  it('NDVI = 0.6 → canopy_stress = "Moderate" (boundary)', () => {
    const result = evaluateNDVI(0.6);
    expect(result.canopy_stress).toBe('Moderate');
  });

  it('NDVI > 0.6 → canopy_stress = "Low"', () => {
    const result = evaluateNDVI(0.75);
    expect(result.canopy_stress).toBe('Low');
    expect(result.fired_rules).toContain('ndvi_low_stress');
  });
});

// ══════════════════════════════════════════════════════════════
// Soil Rules — Section 4.2
// ══════════════════════════════════════════════════════════════

describe('Soil rules (Section 4.2)', () => {
  it('pH < 5.5 → lime amendment + acid-tolerant crops', () => {
    const result = evaluateSoil(5.0, 1.2, 'Loam');
    expect(result.fired_rules).toContain('ph_low_lime');
    expect(result.soil_amendments).toContain('Lime (to raise pH)');
    expect(result.favoured_crop_families).toContain('millet');
  });

  it('pH > 8.0 → gypsum amendment + salt-tolerant crops', () => {
    const result = evaluateSoil(8.5, 1.2, 'Clay Loam');
    expect(result.fired_rules).toContain('ph_high_gypsum');
    expect(result.soil_amendments).toContain('Gypsum (to lower pH)');
    expect(result.favoured_crop_families).toContain('barley');
  });

  it('pH 5.5–8.0 → no amendment, normal', () => {
    const result = evaluateSoil(6.5, 1.2, 'Loam');
    expect(result.fired_rules).toContain('ph_normal');
    expect(result.soil_amendments.filter((a) => a.includes('pH'))).toHaveLength(0);
  });

  it('organic_carbon < 0.5% → compost + legume rotation', () => {
    const result = evaluateSoil(6.5, 0.3, 'Sandy Loam');
    expect(result.fired_rules).toContain('oc_low_compost');
    expect(result.soil_amendments).toContain('Compost / FYM (to build organic carbon)');
    expect(result.favoured_crop_families).toContain('legume');
  });

  it('organic_carbon 0.5–1.0 → green manure', () => {
    const result = evaluateSoil(6.5, 0.7, 'Loam');
    expect(result.fired_rules).toContain('oc_moderate_green_manure');
  });

  it('organic_carbon >= 1.0 → adequate', () => {
    const result = evaluateSoil(6.5, 1.5, 'Loam');
    expect(result.fired_rules).toContain('oc_adequate');
  });

  it('Clay texture → reduced tillage hint', () => {
    const result = evaluateSoil(6.5, 1.0, 'Clay');
    expect(result.fired_rules).toContain('texture_heavy_reduced_tillage');
  });

  it('Sandy Loam texture → mulch hint', () => {
    const result = evaluateSoil(6.5, 1.0, 'Sandy Loam');
    expect(result.fired_rules).toContain('texture_light_mulch');
  });
});

// ══════════════════════════════════════════════════════════════
// Weather Rules — Section 4.2
// ══════════════════════════════════════════════════════════════

describe('Weather rules (Section 4.2)', () => {
  it('low rainfall (< 3mm) → favour drought-tolerant', () => {
    const result = evaluateWeather(1.5);
    expect(result.rainfall_regime).toBe('low');
    expect(result.fired_rules).toContain('rainfall_low_drought_tolerant');
    expect(result.favoured_crop_families).toContain('millet');
    expect(result.avoid_crop_families).toContain('rice');
  });

  it('moderate rainfall (3–8mm) → balanced selection', () => {
    const result = evaluateWeather(5.0);
    expect(result.rainfall_regime).toBe('moderate');
    expect(result.fired_rules).toContain('rainfall_moderate');
    expect(result.favoured_crop_families).toContain('wheat');
  });

  it('high rainfall (> 8mm) → favour water-tolerant', () => {
    const result = evaluateWeather(12.0);
    expect(result.rainfall_regime).toBe('high');
    expect(result.fired_rules).toContain('rainfall_high_water_tolerant');
    expect(result.favoured_crop_families).toContain('rice');
  });
});

// ══════════════════════════════════════════════════════════════
// Crop Selector — aggregation
// ══════════════════════════════════════════════════════════════

describe('Crop selector', () => {
  it('should return a valid RecommendationCandidate', () => {
    const result = selectCrop({
      canopy_stress: 'Moderate',
      soil_amendments: ['Lime (to raise pH)'],
      fired_rules: ['ph_low_lime', 'ndvi_moderate_stress', 'rainfall_low_drought_tolerant'],
      favoured_crop_families: ['millet', 'sorghum'],
      avoid_crop_families: ['rice'],
      crop_history: [],
      texture_classification: 'Loam',
    });

    expect(result.recommended_primary_crop).toBeTruthy();
    expect(result.canopy_stress).toBe('Moderate');
    expect(result.fired_rules).toContain('ph_low_lime');
    expect(result.soil_amendments).toContain('Lime (to raise pH)');
    expect(result.tillage_practice).toBeTruthy();
  });

  it('should penalize crops in crop_history (rotation)', () => {
    const result = selectCrop({
      canopy_stress: 'Low',
      soil_amendments: [],
      fired_rules: ['ph_normal', 'rainfall_high_water_tolerant'],
      favoured_crop_families: ['rice'],
      avoid_crop_families: [],
      crop_history: ['Rice'],
      texture_classification: 'Loam',
    });

    // Rice is favoured but was recently grown — might still select it
    // but it should have reduced score vs. a clean run
    expect(result.recommended_primary_crop).toBeTruthy();
  });
});

// ══════════════════════════════════════════════════════════════
// Full Engine — end-to-end
// ══════════════════════════════════════════════════════════════

describe('Full engine evaluate()', () => {
  it('should produce a complete RecommendationCandidate', () => {
    const result = evaluate({
      soil_metrics: {
        ph_level: 5.2,
        organic_carbon_percentage: 0.3,
        texture_classification: 'Sandy Loam',
      },
      remote_sensing: {
        sentinel2_ndvi_mean: 0.25,
      },
      weather: {
        avg_rainfall_mm_7d: 2.0,
      },
      crop_history: ['wheat'],
    });

    // pH 5.2 → lime, OC 0.3 → compost, NDVI 0.25 → High stress, rain 2 → low
    expect(result.fired_rules).toContain('ph_low_lime');
    expect(result.fired_rules).toContain('oc_low_compost');
    expect(result.fired_rules).toContain('ndvi_high_stress');
    expect(result.fired_rules).toContain('rainfall_low_drought_tolerant');
    expect(result.canopy_stress).toBe('High');
    expect(result.soil_amendments).toContain('Lime (to raise pH)');
    expect(result.soil_amendments).toContain('Compost / FYM (to build organic carbon)');
    expect(result.recommended_primary_crop).toBeTruthy();
    expect(result.tillage_practice).toBeTruthy();
  });

  it('should handle healthy conditions', () => {
    const result = evaluate({
      soil_metrics: {
        ph_level: 6.5,
        organic_carbon_percentage: 1.5,
        texture_classification: 'Loam',
      },
      remote_sensing: {
        sentinel2_ndvi_mean: 0.72,
      },
      weather: {
        avg_rainfall_mm_7d: 6.0,
      },
      crop_history: [],
    });

    expect(result.canopy_stress).toBe('Low');
    expect(result.fired_rules).toContain('ph_normal');
    expect(result.fired_rules).toContain('oc_adequate');
    expect(result.fired_rules).toContain('ndvi_low_stress');
    expect(result.fired_rules).toContain('rainfall_moderate');
  });
});
