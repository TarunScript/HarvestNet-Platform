/**
 * Soil test store — in-memory storage for submissions and results.
 * Addendum Section 20.
 *
 * Production: backed by Cloud Firestore.
 * Development: in-memory Map for local iteration.
 */

import type { SoilTestSubmission, SoilTestResult } from '@harvestnet/schemas';

export interface SoilTestStore {
  saveSubmission(submission: SoilTestSubmission): Promise<void>;
  saveResult(result: SoilTestResult): Promise<void>;
  getResultById(resultId: string): Promise<SoilTestResult | null>;
  getResultsByFarmerId(farmerId: string): Promise<SoilTestResult[]>;
  getResultsByPlotId(plotId: string): Promise<SoilTestResult[]>;
}

export function createSoilTestStore(): SoilTestStore {
  const submissions = new Map<string, SoilTestSubmission>();
  const results = new Map<string, SoilTestResult>();
  // Index: farmer_id → result_ids
  const farmerIndex = new Map<string, string[]>();
  // Index: plot_id → result_ids
  const plotIndex = new Map<string, string[]>();

  return {
    async saveSubmission(submission: SoilTestSubmission): Promise<void> {
      submissions.set(submission.submission_id, { ...submission });
    },

    async saveResult(result: SoilTestResult): Promise<void> {
      results.set(result.result_id, { ...result });

      // Update farmer index
      const sub = submissions.get(result.submission_id);
      if (sub) {
        const farmerResults = farmerIndex.get(sub.farmer_id) || [];
        farmerResults.unshift(result.result_id); // most recent first
        farmerIndex.set(sub.farmer_id, farmerResults);

        // Update plot index if plot_id present
        if (sub.plot_id) {
          const plotResults = plotIndex.get(sub.plot_id) || [];
          plotResults.unshift(result.result_id);
          plotIndex.set(sub.plot_id, plotResults);
        }
      }
    },

    async getResultById(resultId: string): Promise<SoilTestResult | null> {
      return results.get(resultId) ?? null;
    },

    async getResultsByFarmerId(farmerId: string): Promise<SoilTestResult[]> {
      const ids = farmerIndex.get(farmerId) || [];
      return ids.map((id) => results.get(id)).filter(Boolean) as SoilTestResult[];
    },

    async getResultsByPlotId(plotId: string): Promise<SoilTestResult[]> {
      const ids = plotIndex.get(plotId) || [];
      return ids.map((id) => results.get(id)).filter(Boolean) as SoilTestResult[];
    },
  };
}
