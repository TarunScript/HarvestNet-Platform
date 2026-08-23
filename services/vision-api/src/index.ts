/**
 * vision-api — Disease diagnosis via Gemini Vision + N3 confidence gating.
 * Section 7, Section 10.2.
 *
 * @see Section 4.3  — DiagnosisEvent feeds outbreak-aggregator
 * @see Section 10.2 — Vision diagnosis prompt
 * @see Section 2.1  — N3 confidence-gated human escalation
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createDiagnosisRoutes } from './routes/diagnosis-routes.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' })); // Allow larger payloads for base64 images

const PORT = process.env.VISION_API_PORT || 3003;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';

// Register routes
app.use('/', createDiagnosisRoutes(GEMINI_API_KEY));

app.listen(PORT, () => {
  console.log(`[vision-api] disease diagnosis service on port ${PORT}`);
  console.log(`  Gemini API: ${GEMINI_API_KEY ? 'configured' : 'NOT configured (using simulated diagnosis)'}`);
  console.log(`  Escalation threshold: ${process.env.DIAGNOSIS_ESCALATION_CONFIDENCE || '0.6'}`);
});

export default app;
