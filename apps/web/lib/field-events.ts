/**
 * Field Event System — Event-driven data abstraction for the environmental layer.
 * Generates spatial events from existing weather, advisory, and alert data.
 * Architecture ready for real-time WebSocket events.
 */

// ─── Event Types ───────────────────────────────────────────────
export type FieldEventType =
  | "RAIN"
  | "WIND"
  | "SUN"
  | "HEAT"
  | "FROST"
  | "DROUGHT"
  | "FLOOD"
  | "SOIL_MOISTURE"
  | "VEGETATION_STRESS"
  | "SATELLITE_ANOMALY"
  | "PEST_RISK"
  | "DISEASE_RISK";

export type EventSeverity = "LOW" | "MODERATE" | "HIGH";

export interface FieldEvent {
  id: string;
  type: FieldEventType;
  label: string;
  description: string;
  severity: EventSeverity;
  direction?: string; // compass direction e.g. "SW", "NE"
  position: { x: number; y: number }; // % position on the field canvas
  data: Record<string, string | number | boolean>;
  timestamp: string;
  expiresAt?: string;
  /** Update frequency hint for UI — not real-time pretense */
  updateFrequency: "frequent" | "periodic" | "slow" | "static";
}

// ─── Event Generator ───────────────────────────────────────────
// Converts raw hook data into visual FieldEvents for the globe layer

interface WeatherInput {
  temp: number;
  humidity: number;
  wind: number;
  rainfall: number;
  condition: string;
}

interface AdvisoryInput {
  soil_metrics: { ph_level: number; organic_carbon_percentage: number; texture_classification: string };
  remote_sensing: { sentinel2_ndvi_mean: number };
  weather: { temperature_celsius: number; humidity: number; avg_rainfall_mm_7d: number };
  regenerative_plan: { canopy_stress: string };
}

interface AlertInput {
  alert_id: string;
  condition: string;
  severity: string;
  farmer_report_count: number;
  advisory?: string;
}

export function generateFieldEvents(
  weather: WeatherInput | null,
  advisory: AdvisoryInput | null,
  alerts: AlertInput[]
): FieldEvent[] {
  const events: FieldEvent[] = [];
  const now = new Date().toISOString();

  // ── Rain Event ──
  if (weather && (weather.rainfall > 0 || weather.condition.toLowerCase().includes("rain") || weather.condition.toLowerCase().includes("shower"))) {
    events.push({
      id: "evt-rain",
      type: "RAIN",
      label: "Rain",
      description: weather.rainfall > 0
        ? `${weather.rainfall}mm rainfall detected`
        : "Rain approaching your area",
      severity: weather.rainfall > 20 ? "HIGH" : weather.rainfall > 5 ? "MODERATE" : "LOW",
      direction: "W",
      position: { x: 20, y: 25 },
      data: {
        amount_mm: weather.rainfall,
        eta_hours: weather.rainfall > 0 ? 0 : 2,
        condition: weather.condition,
      },
      timestamp: now,
      updateFrequency: "frequent",
    });
  }

  // ── Wind Event ──
  if (weather && weather.wind > 5) {
    events.push({
      id: "evt-wind",
      type: "WIND",
      label: "Wind",
      description: `${weather.wind} km/h winds`,
      severity: weather.wind > 40 ? "HIGH" : weather.wind > 20 ? "MODERATE" : "LOW",
      direction: "SW",
      position: { x: 75, y: 70 },
      data: {
        speed_kmh: weather.wind,
        direction: "Southwest",
        gust_warning: weather.wind > 35,
      },
      timestamp: now,
      updateFrequency: "frequent",
    });
  }

  // ── Sun / Heat Event ──
  if (weather) {
    const isHot = weather.temp > 35;
    events.push({
      id: "evt-sun",
      type: isHot ? "HEAT" : "SUN",
      label: isHot ? "Heat Warning" : "Sunlight",
      description: isHot
        ? `${weather.temp}°C — high heat stress risk`
        : `${weather.temp}°C — ${weather.condition}`,
      severity: weather.temp > 40 ? "HIGH" : weather.temp > 35 ? "MODERATE" : "LOW",
      position: { x: 80, y: 15 },
      data: {
        temperature: weather.temp,
        peak_hours: "2–4 PM",
        humidity: weather.humidity,
      },
      timestamp: now,
      updateFrequency: "frequent",
    });
  }

  // ── Soil Moisture Event ──
  if (advisory) {
    const rainfall7d = advisory.weather.avg_rainfall_mm_7d;
    const isDry = rainfall7d < 2;
    const isWet = rainfall7d > 15;
    if (isDry || isWet) {
      events.push({
        id: "evt-soil-moisture",
        type: isDry ? "DROUGHT" : "SOIL_MOISTURE",
        label: isDry ? "Dry Conditions" : "High Moisture",
        description: isDry
          ? "Low rainfall in the past 7 days — consider irrigation"
          : "Elevated soil moisture — watch for root stress",
        severity: isDry && rainfall7d < 1 ? "HIGH" : "MODERATE",
        position: { x: 50, y: 80 },
        data: {
          avg_rainfall_7d: rainfall7d,
          soil_ph: advisory.soil_metrics.ph_level,
          organic_carbon: advisory.soil_metrics.organic_carbon_percentage,
        },
        timestamp: now,
        updateFrequency: "slow",
      });
    }
  }

  // ── Vegetation Stress Event ──
  if (advisory && advisory.regenerative_plan.canopy_stress !== "Low") {
    events.push({
      id: "evt-vegetation",
      type: "VEGETATION_STRESS",
      label: "Vegetation Stress",
      description: `${advisory.regenerative_plan.canopy_stress} canopy stress detected via NDVI`,
      severity: advisory.regenerative_plan.canopy_stress === "High" ? "HIGH" : "MODERATE",
      position: { x: 45, y: 45 },
      data: {
        ndvi: advisory.remote_sensing.sentinel2_ndvi_mean,
        stress_level: advisory.regenerative_plan.canopy_stress,
      },
      timestamp: now,
      updateFrequency: "periodic",
    });
  }

  // ── Disease / Pest Risk Events (from alerts) ──
  alerts.forEach((alert, i) => {
    const cond = (alert.condition || "").toLowerCase();
    const isPest = cond.includes("armyworm") ||
                   cond.includes("pest") ||
                   cond.includes("insect");
    events.push({
      id: `evt-alert-${alert.alert_id || i}`,
      type: isPest ? "PEST_RISK" : "DISEASE_RISK",
      label: alert.condition,
      description: alert.advisory || `${alert.farmer_report_count} farmer reports in your area`,
      severity: alert.severity === "High" ? "HIGH" : alert.severity === "Moderate" ? "MODERATE" : "LOW",
      position: { x: 30 + i * 20, y: 35 + i * 15 },
      data: {
        reports: alert.farmer_report_count,
        condition: alert.condition,
        severity: alert.severity,
      },
      timestamp: now,
      updateFrequency: "periodic",
    });
  });

  return events;
}
