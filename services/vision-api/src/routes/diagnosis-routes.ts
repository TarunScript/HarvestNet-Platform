/**
 * Vision API routes — disease diagnosis endpoint.
 * Section 8, Section 10.2.
 *
 * POST /api/v1/diagnosis
 *   Submit a crop photo for disease diagnosis.
 *   Returns DiagnosisEvent + farmer-facing remedy text.
 *
 * @see Section 8    — /api/v1/diagnosis endpoint
 * @see Section 10.2 — Vision diagnosis prompt
 * @see Section 2.1  — N3 confidence-gated escalation
 */

import { Router, Request, Response } from 'express';
import { diagnose, type DiagnosisInput } from '../diagnosis-engine.js';

export function createDiagnosisRoutes(apiKey: string): Router {
  const router = Router();

  /**
   * POST /api/v1/diagnosis
   *
   * Submit a crop photo for disease diagnosis.
   * Section 8: returns DiagnosisEvent + farmer-facing remedy text.
   */
  router.post('/api/v1/diagnosis', async (req: Request, res: Response): Promise<void> => {
    try {
      const { image_data, image_url, crop, latitude, longitude, farmer_id } = req.body;

      // Validate required fields
      if (!crop || latitude == null || longitude == null) {
        res.status(400).json({
          error: 'Missing required fields: crop, latitude, longitude',
        });
        return;
      }

      if (!image_data && !image_url) {
        res.status(400).json({
          error: 'Either image_data (base64) or image_url is required',
        });
        return;
      }

      const input: DiagnosisInput = {
        image_data,
        image_url,
        crop,
        latitude,
        longitude,
        farmer_id,
      };

      const result = await diagnose(apiKey, input);

      res.json({
        ...result.diagnosis_event,
        remedy_text: result.remedy_text,
        nearest_kvk: result.nearest_kvk,
      });
    } catch (error) {
      console.error('[vision-api] Diagnosis error:', error);
      res.status(500).json({ error: 'Diagnosis failed' });
    }
  });

  /**
   * GET /health
   */
  router.get('/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'vision-api',
      novelty: 'N3',
      escalation_threshold: parseFloat(process.env.DIAGNOSIS_ESCALATION_CONFIDENCE || '0.6'),
    });
  });

  return router;
}
