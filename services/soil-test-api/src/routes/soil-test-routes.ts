/**
 * Soil test API routes — Addendum Section 20.5.
 *
 * Endpoints:
 *   POST /api/v1/soil-tests                        — Submit DIY test Mode A
 *   GET  /api/v1/soil-tests/:result_id              — Fetch a past result
 *   GET  /api/v1/farmers/:farmer_id/soil-tests     — Farmer's history
 *   GET  /api/v1/plots/:plot_id/soil-tests          — Plot's history
 *
 * Calls rules-engine as a library (not as a separate service fork).
 *
 * @see Addendum Section 20.5 — API contract
 * @see Addendum Section 20.2 — Mode A (manual DIY entry)
 */

import { Router, Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import type {
  SoilTestSubmission,
  SoilTestResult,
  SoilTestMethod,
  SoilTestConfidence,
} from '@harvestnet/schemas';
import type { SoilTestStore } from '../store/soil-test-store.js';
import { evaluateDIYSoilTest } from '@harvestnet/rules-engine/src/rules/soil-diy-rules.js';

interface SoilTestConfig {
  geminiApiKey: string;
}

export function createSoilTestRoutes(store: SoilTestStore, config: SoilTestConfig): Router {
  const router = Router();

  /**
   * POST /api/v1/soil-tests
   * Submit a DIY test (Mode A or B); returns a SoilTestResult.
   * Addendum Section 20.5.
   */
  router.post('/api/v1/soil-tests', async (req: Request, res: Response): Promise<void> => {
    try {
      const {
        farmer_id,
        plot_id,
        method,
        observed_inputs,
        photo_url,
      } = req.body;

      // Validate required fields
      if (!farmer_id || !method || !observed_inputs) {
        res.status(400).json({
          error: 'Missing required fields: farmer_id, method, observed_inputs',
        });
        return;
      }

      const submission_id = uuidv4();
      const submission: SoilTestSubmission = {
        submission_id,
        farmer_id,
        plot_id: plot_id || null,
        method: method as SoilTestMethod,
        observed_inputs,
        photo_url: photo_url || null,
        submitted_at: new Date().toISOString(),
      };

      await store.saveSubmission(submission);

      // Evaluate using the DIY rule bands (calls rules-engine as library)
      const diyResult = evaluateDIYSoilTest(observed_inputs);

      // Determine confidence based on method (Addendum 20.4)
      let confidence: SoilTestConfidence;
      if (method === 'diy_manual') {
        confidence = 'diy-estimate';
      } else if (method === 'diy_photo') {
        confidence = 'diy-photo-estimate';
      } else {
        confidence = 'lab-grade';
      }

      // N3 pattern: escalate for photo mode with low confidence
      const escalate_to_extension_officer = method === 'diy_photo' && confidence === 'diy-photo-estimate';

      // Generate explanation text
      const explanation_text = generateExplanation(diyResult, method);

      const result: SoilTestResult = {
        result_id: uuidv4(),
        submission_id,
        soil_metrics: {
          ph_level: diyResult.soil_metrics.ph_level,
          organic_carbon_percentage: diyResult.soil_metrics.organic_carbon_percentage,
          texture_classification: diyResult.soil_metrics.texture_classification,
        },
        confidence,
        escalate_to_extension_officer,
        fired_rules: diyResult.fired_rules,
        soil_amendments: diyResult.soil_amendments,
        suitable_crops: diyResult.suitable_crops,
        explanation_text,
      };

      await store.saveResult(result);

      res.status(201).json(result);
    } catch (error) {
      console.error('[soil-test-api] Submission error:', error);
      res.status(500).json({ error: 'Soil test submission failed' });
    }
  });

  /**
   * GET /api/v1/soil-tests/:result_id
   * Fetch a past result, including its fired_rules trace.
   * Addendum Section 20.5.
   */
  router.get('/api/v1/soil-tests/:result_id', async (req: Request, res: Response): Promise<void> => {
    try {
      const result = await store.getResultById(req.params.result_id!);
      if (!result) {
        res.status(404).json({ error: 'Result not found' });
        return;
      }
      res.json(result);
    } catch (error) {
      console.error('[soil-test-api] Fetch error:', error);
      res.status(500).json({ error: 'Failed to fetch result' });
    }
  });

  /**
   * GET /api/v1/farmers/:farmer_id/soil-tests
   * A farmer's full soil-test history.
   * Addendum Section 20.5.
   */
  router.get('/api/v1/farmers/:farmer_id/soil-tests', async (req: Request, res: Response): Promise<void> => {
    try {
      const results = await store.getResultsByFarmerId(req.params.farmer_id!);
      res.json({ farmer_id: req.params.farmer_id, results });
    } catch (error) {
      console.error('[soil-test-api] History error:', error);
      res.status(500).json({ error: 'Failed to fetch history' });
    }
  });

  /**
   * GET /api/v1/plots/:plot_id/soil-tests
   * Same history, scoped to one plot.
   * Addendum Section 20.5.
   */
  router.get('/api/v1/plots/:plot_id/soil-tests', async (req: Request, res: Response): Promise<void> => {
    try {
      const results = await store.getResultsByPlotId(req.params.plot_id!);
      res.json({ plot_id: req.params.plot_id, results });
    } catch (error) {
      console.error('[soil-test-api] Plot history error:', error);
      res.status(500).json({ error: 'Failed to fetch plot soil tests' });
    }
  });

  /**
   * GET /health
   */
  router.get('/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'soil-test-api' });
  });

  return router;
}

/**
 * Generate a human-readable explanation of the soil test results.
 * This is a fallback when Gemini narration is not available.
 * Same Section 10.1 pattern: narrate-only, never invent facts.
 */
function generateExplanation(
  result: ReturnType<typeof evaluateDIYSoilTest>,
  method: string
): string {
  const { soil_metrics, soil_amendments, suitable_crops } = result;
  const parts: string[] = [];

  parts.push(`Based on your ${method === 'diy_manual' ? 'DIY home test' : 'soil assessment'}:`);
  parts.push(`• Soil pH: ${soil_metrics.ph_level} — ${soil_metrics.ph_level < 5.5 ? 'acidic (below optimal)' : soil_metrics.ph_level > 8.0 ? 'alkaline (above optimal)' : 'within healthy range'}`);
  parts.push(`• Organic Carbon: ${soil_metrics.organic_carbon_percentage}% — ${soil_metrics.organic_carbon_percentage < 0.5 ? 'low (needs improvement)' : soil_metrics.organic_carbon_percentage < 1.0 ? 'moderate' : 'good'}`);
  parts.push(`• Soil Texture: ${soil_metrics.texture_classification}`);
  parts.push(`• Drainage: ${soil_metrics.drainage_class}`);

  if (soil_amendments.length > 0) {
    parts.push(`\nRecommended amendments: ${soil_amendments.join('; ')}`);
  }
  if (suitable_crops.length > 0) {
    parts.push(`Suitable crops for your soil: ${suitable_crops.join(', ')}`);
  }

  return parts.join('\n');
}
