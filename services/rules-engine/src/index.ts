/**
 * rules-engine — L2a deterministic agronomic scoring service.
 * Section 4.2, Section 7.
 *
 * Exposes the rules engine as an HTTP service so advisory-api
 * can call it at POST /evaluate.
 *
 * This service NEVER calls an LLM. It is pure deterministic
 * scoring with unit tests (Section 9, M3).
 *
 * @see Section 4.2 — N1 spec
 * @see Section 7   — Repository structure
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { evaluate, type RulesEngineInput } from './engine.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.RULES_ENGINE_PORT || 3006;

/**
 * POST /evaluate
 *
 * Accepts soil_metrics, remote_sensing, weather, and crop_history.
 * Returns a RecommendationCandidate (Section 5).
 *
 * Called by advisory-api (Section 4.1 step 3).
 */
app.post('/evaluate', (req, res) => {
  try {
    const { soil_metrics, remote_sensing, weather, crop_history } = req.body as RulesEngineInput;

    // Validate required inputs
    if (!soil_metrics || !remote_sensing || !weather) {
      res.status(400).json({
        error: 'Missing required fields: soil_metrics, remote_sensing, weather',
      });
      return;
    }

    const recommendation = evaluate({
      soil_metrics,
      remote_sensing,
      weather,
      crop_history: crop_history || [],
    });

    res.json(recommendation);
  } catch (error) {
    console.error('[rules-engine] Evaluation error:', error);
    res.status(500).json({ error: 'Rules engine evaluation failed' });
  }
});

/**
 * GET /health
 */
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'rules-engine', layer: 'L2a', novelty: 'N1' });
});

app.listen(PORT, () => {
  console.log(`[rules-engine] L2a deterministic scoring service on port ${PORT}`);
});

// Export for testing and for soil-test-api to import as library
export { evaluate };
export type { RulesEngineInput };
export default app;
