/**
 * soil-test-api — DIY Soil Testing service.
 * Addendum Section 20.
 *
 * Accepts farmer-supplied soil test input, calls into the existing
 * rules-engine as a library, stores the result.
 *
 * Does NOT fork the rules engine — uses the same agronomic rules
 * with an added DIY rule-band table (Addendum Section 20.3).
 *
 * @see Addendum Section 20   — DIY Soil Testing Module
 * @see Addendum Section 20.1 — Service architecture
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { createSoilTestRoutes } from './routes/soil-test-routes.js';
import { createSoilTestStore } from './store/soil-test-store.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.SOIL_TEST_API_PORT || 3008;
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || '';

// Initialize store
const store = createSoilTestStore();

// Register routes
app.use('/', createSoilTestRoutes(store, { geminiApiKey: GEMINI_API_KEY }));

app.listen(PORT, () => {
  console.log(`[soil-test-api] DIY soil testing service on port ${PORT}`);
});

export default app;
