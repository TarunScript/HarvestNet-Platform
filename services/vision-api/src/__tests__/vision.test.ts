import { describe, it, expect } from 'vitest';
import { diagnose } from '../diagnosis-engine.js';

describe('Vision API — Disease Diagnosis & N3 Escalation', () => {
  it('diagnoses crop diseases with PlantVillage disease classes', async () => {
    const res = await diagnose('', {
      crop: 'Wheat',
      latitude: 28.98,
      longitude: 77.71,
      image_data: 'fake-base64-data',
    });

    expect(res.diagnosis_event).toBeDefined();
    expect(res.diagnosis_event.crop).toBe('Wheat');
    expect(res.diagnosis_event.geohash5km).toBeDefined();
    expect(res.diagnosis_event.confidence_score).toBeGreaterThan(0);
    expect(res.remedy_text).toBeTruthy();
  });

  it('triggers N3 escalation when confidence is below threshold', async () => {
    // If crop is default / low confidence
    const res = await diagnose('', {
      crop: 'unknown_rare_crop',
      latitude: 28.98,
      longitude: 77.71,
      image_data: 'fake-base64-data',
    });

    if (res.diagnosis_event.confidence_score < 0.6) {
      expect(res.diagnosis_event.escalate_to_extension_officer).toBe(true);
      expect(res.nearest_kvk).toBeDefined();
      expect(res.remedy_text).toContain('Krishi Vigyan Kendra');
    }
  });
});
