import { describe, it, expect } from 'vitest';
import { evaluateDIYSoilTest, classifyTextureFromJarTest, phFromColourBand, classifyDrainage } from '@harvestnet/rules-engine/src/rules/soil-diy-rules.js';

describe('DIY Soil Test Rules (Addendum Section 20.3)', () => {
  it('classifies jar test texture correctly', () => {
    expect(classifyTextureFromJarTest(40, 35, 25)).toBe('Loam');
    expect(classifyTextureFromJarTest(10, 20, 70)).toBe('Clay');
    expect(classifyTextureFromJarTest(90, 5, 5)).toBe('Sand');
    expect(classifyTextureFromJarTest(75, 15, 10)).toBe('Sandy Loam');
  });

  it('maps pH strip color bands to pH midpoints', () => {
    expect(phFromColourBand('dark_red')).toBe(3.5);
    expect(phFromColourBand('yellow_green')).toBe(6.75);
    expect(phFromColourBand('blue')).toBe(9.5);
  });

  it('classifies drainage test times', () => {
    expect(classifyDrainage(3)).toBe('fast');
    expect(classifyDrainage(12)).toBe('moderate');
    expect(classifyDrainage(30)).toBe('slow');
  });

  it('evaluates observed DIY inputs into soil metrics and amendments', () => {
    const result = evaluateDIYSoilTest({
      jar_test_ratio: { sand_pct: 40, silt_pct: 35, clay_pct: 25 },
      ph_strip_color_band: 'orange_red', // pH ~5.25 -> acidic
      soil_color_om_band: 'very_light', // OC ~0.3 -> low
      drainage_test_minutes: 10,
    });

    expect(result.soil_metrics.ph_level).toBe(5.3);
    expect(result.soil_metrics.texture_classification).toBe('Loam');
    expect(result.soil_amendments).toContain('Lime (to raise pH)');
    expect(result.soil_amendments).toContain('Compost / FYM (to build organic carbon)');
    expect(result.fired_rules).toContain('ph_low_lime');
    expect(result.fired_rules).toContain('oc_low_compost');
  });
});
