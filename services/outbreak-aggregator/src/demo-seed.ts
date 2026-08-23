/**
 * Demo seed data — Section 4.3 demo tip.
 *
 * 6–8 synthetic-but-clearly-labeled DiagnosisEvents around one test
 * region (Meerut, UP — matches the reference UI) so an OutbreakAlert
 * is GUARANTEED to fire live during the demo.
 *
 * DEMO SEED — NOT real farmer data. Clearly labeled as synthetic.
 *
 * @see Section 4.3 — Demo tip: seed DiagnosisEvents before demo
 */

import type { DiagnosisEvent } from '@harvestnet/schemas';
import ngeohash from 'ngeohash';

/**
 * Generate demo seed DiagnosisEvents.
 *
 * All events are clustered in the Meerut, Uttar Pradesh area
 * (~28.98°N, 77.71°E) so they share the same geohash5km cell
 * and will trigger an OutbreakAlert when count >= threshold.
 */
export function generateDemoSeedEvents(): DiagnosisEvent[] {
  // Meerut, UP region — all within the same ~5km geohash cell
  const baseLatitude = 28.98;
  const baseLongitude = 77.71;
  const geohash5km = ngeohash.encode(baseLatitude, baseLongitude, 5);

  const now = Date.now();
  const ONE_DAY_MS = 24 * 60 * 60 * 1000;

  /**
   * 8 synthetic DiagnosisEvents for Yellow Rust on Wheat.
   * Spread over the last 4 days to stay within the default
   * OUTBREAK_ALERT_WINDOW_DAYS=5 rolling window.
   */
  const events: DiagnosisEvent[] = [
    {
      event_id: 'demo-seed-001',
      timestamp: new Date(now - 4 * ONE_DAY_MS).toISOString(),
      geohash5km,
      crop: 'Wheat',
      identified_condition: 'Yellow Rust (Puccinia striiformis)',
      confidence_score: 0.87,
      escalate_to_extension_officer: false,
    },
    {
      event_id: 'demo-seed-002',
      timestamp: new Date(now - 3.5 * ONE_DAY_MS).toISOString(),
      geohash5km,
      crop: 'Wheat',
      identified_condition: 'Yellow Rust (Puccinia striiformis)',
      confidence_score: 0.82,
      escalate_to_extension_officer: false,
    },
    {
      event_id: 'demo-seed-003',
      timestamp: new Date(now - 3 * ONE_DAY_MS).toISOString(),
      geohash5km,
      crop: 'Wheat',
      identified_condition: 'Yellow Rust (Puccinia striiformis)',
      confidence_score: 0.91,
      escalate_to_extension_officer: false,
    },
    {
      event_id: 'demo-seed-004',
      timestamp: new Date(now - 2.5 * ONE_DAY_MS).toISOString(),
      geohash5km,
      crop: 'Wheat',
      identified_condition: 'Yellow Rust (Puccinia striiformis)',
      confidence_score: 0.78,
      escalate_to_extension_officer: false,
    },
    {
      event_id: 'demo-seed-005',
      timestamp: new Date(now - 2 * ONE_DAY_MS).toISOString(),
      geohash5km,
      crop: 'Wheat',
      identified_condition: 'Yellow Rust (Puccinia striiformis)',
      confidence_score: 0.85,
      escalate_to_extension_officer: false,
    },
    {
      event_id: 'demo-seed-006',
      timestamp: new Date(now - 1.5 * ONE_DAY_MS).toISOString(),
      geohash5km,
      crop: 'Wheat',
      identified_condition: 'Yellow Rust (Puccinia striiformis)',
      confidence_score: 0.88,
      escalate_to_extension_officer: false,
    },
    {
      event_id: 'demo-seed-007',
      timestamp: new Date(now - 1 * ONE_DAY_MS).toISOString(),
      geohash5km,
      crop: 'Wheat',
      identified_condition: 'Yellow Rust (Puccinia striiformis)',
      confidence_score: 0.73,
      escalate_to_extension_officer: false,
    },
    {
      event_id: 'demo-seed-008',
      timestamp: new Date(now - 0.5 * ONE_DAY_MS).toISOString(),
      geohash5km,
      crop: 'Wheat',
      identified_condition: 'Yellow Rust (Puccinia striiformis)',
      confidence_score: 0.90,
      escalate_to_extension_officer: false,
    },
  ];

  return events;
}

/**
 * Seed the outbreak-aggregator with demo events via its HTTP API.
 *
 * Call this at startup or before a demo to ensure OutbreakAlerts
 * are guaranteed to fire.
 */
export async function seedDemoEvents(
  outbreakAggregatorUrl: string = 'http://localhost:3007'
): Promise<void> {
  const events = generateDemoSeedEvents();

  console.log(`[demo-seed] Seeding ${events.length} demo DiagnosisEvents to outbreak-aggregator...`);

  for (const event of events) {
    try {
      await fetch(`${outbreakAggregatorUrl}/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event),
      });
    } catch (err) {
      console.warn(`[demo-seed] Failed to seed event ${event.event_id}:`, err);
    }
  }

  // Trigger aggregation to generate alerts
  try {
    const response = await fetch(`${outbreakAggregatorUrl}/aggregate`, {
      method: 'POST',
    });
    const result = await response.json();
    console.log(`[demo-seed] Aggregation result:`, result);
  } catch (err) {
    console.warn('[demo-seed] Failed to trigger aggregation:', err);
  }

  console.log('[demo-seed] Demo seed complete.');
}
