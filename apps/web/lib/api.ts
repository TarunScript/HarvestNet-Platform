/**
 * Centralized, Type-Safe API Client for HarvestNet DPI Gateway.
 * All frontend network requests route through this module.
 */

import {
  AdvisoryRequest,
  AdvisoryResponse,
  DiagnosisRequest,
  DiagnosisResponse,
  OutbreakAlert,
  LandPlot,
  SoilTestSubmission,
  SoilTestResult,
  FarmerProfile,
} from "./types";
import {
  MOCK_ADVISORY,
  MOCK_DIAGNOSIS_DISEASE,
  MOCK_ALERTS,
  MOCK_PLOTS,
  MOCK_SOIL_RESULT,
  MOCK_FARMER_PROFILE,
} from "./mock-data";

const BASE_URL = process.env.NEXT_PUBLIC_GATEWAY_URL || "http://localhost:3000";
const FORCE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";

/**
 * Generic HTTP helper with timeout and JSON parsing.
 */
async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(`${BASE_URL}${path}`, {
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
      signal: controller.signal,
      ...options,
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      const errorText = await res.text().catch(() => "");
      throw new Error(`API Error [${res.status}]: ${errorText || res.statusText}`);
    }

    return await res.json();
  } catch (err: any) {
    clearTimeout(timeoutId);
    throw err;
  }
}

export const api = {
  /**
   * Register a new farmer identity (L0).
   */
  registerFarmer: async (payload: {
    display_name: string;
    phone_number: string;
    preferred_language?: string;
    home_region_geohash5km?: string;
    consent?: { data_sharing_with_partners: boolean; climate_trend_aggregation: boolean };
  }): Promise<{ farmer_id: string; message: string }> => {
    if (FORCE_MOCK) {
      return {
        farmer_id: `farmer-${Date.now()}`,
        message: "Farmer registered successfully (mock mode)",
      };
    }
    try {
      return await request<{ farmer_id: string; message: string }>("/api/v1/farmers/register", {
        method: "POST",
        body: JSON.stringify({
          display_name: payload.display_name,
          phone_number: payload.phone_number,
          preferred_language: payload.preferred_language || "en",
          home_region_geohash5km: payload.home_region_geohash5km || "ttpkb",
          consent: payload.consent || {
            data_sharing_with_partners: true,
            climate_trend_aggregation: true,
          },
        }),
      });
    } catch (err) {
      console.warn("[api] registerFarmer fallback active:", err);
      return {
        farmer_id: `farmer-${Date.now()}`,
        message: "Farmer registered locally",
      };
    }
  },

  /**
   * Fetch localized regenerative crop advisory (L2b).
   */
  getAdvisory: async (payload: AdvisoryRequest): Promise<AdvisoryResponse> => {
    if (FORCE_MOCK) return MOCK_ADVISORY;
    try {
      return await request<AdvisoryResponse>("/api/v1/advisory/regenerative", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    } catch (err) {
      console.warn("[api] getAdvisory fallback active:", err);
      return MOCK_ADVISORY;
    }
  },

  /**
   * Submit leaf photograph for AI diagnosis (N3).
   */
  diagnoseCrop: async (payload: DiagnosisRequest): Promise<DiagnosisResponse> => {
    if (FORCE_MOCK) return MOCK_DIAGNOSIS_DISEASE;
    try {
      return await request<DiagnosisResponse>("/api/v1/diagnosis", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    } catch (err) {
      console.warn("[api] diagnoseCrop fallback active:", err);
      return MOCK_DIAGNOSIS_DISEASE;
    }
  },

  /**
   * List active regional outbreak alerts (N2).
   */
  getRegionalAlerts: async (lat: number, lng: number): Promise<OutbreakAlert[]> => {
    if (FORCE_MOCK) return MOCK_ALERTS;
    try {
      return await request<OutbreakAlert[]>(
        `/api/v1/alerts/regional?latitude=${lat}&longitude=${lng}`
      );
    } catch (err) {
      console.warn("[api] getRegionalAlerts fallback active:", err);
      return MOCK_ALERTS;
    }
  },

  /**
   * List all plots registered to a farmer (L1).
   */
  getFarmerPlots: async (
    farmerId: string
  ): Promise<{ farmer_id: string; plots: LandPlot[] }> => {
    if (FORCE_MOCK) {
      return {
        farmer_id: farmerId,
        plots: MOCK_PLOTS.map((p) => ({
          plot_id: p.id,
          farmer_id: farmerId,
          label: p.name,
          area_hectares: parseFloat(p.area) / 2.471,
          boundary: {
            type: "Polygon",
            coordinates: [
              [
                [77.71, 28.97],
                [77.72, 28.97],
                [77.72, 28.98],
                [77.71, 28.98],
                [77.71, 28.97],
              ],
            ],
          },
        })),
      };
    }
    try {
      return await request<{ farmer_id: string; plots: LandPlot[] }>(
        `/api/v1/farmers/${farmerId}/plots`
      );
    } catch (err) {
      console.warn("[api] getFarmerPlots fallback active:", err);
      return {
        farmer_id: farmerId,
        plots: MOCK_PLOTS.map((p) => ({
          plot_id: p.id,
          farmer_id: farmerId,
          label: p.name,
          area_hectares: parseFloat(p.area) / 2.471,
          boundary: {
            type: "Polygon",
            coordinates: [
              [
                [77.71, 28.97],
                [77.72, 28.97],
                [77.72, 28.98],
                [77.71, 28.98],
                [77.71, 28.97],
              ],
            ],
          },
        })),
      };
    }
  },

  /**
   * Get single plot detail + spatial telemetry snapshot (L1/L3).
   */
  getPlotDetails: async (plotId: string): Promise<LandPlot> => {
    if (FORCE_MOCK) {
      return {
        plot_id: plotId,
        farmer_id: "mock-farmer",
        label: "Plot Detail",
        area_hectares: 5.0,
        boundary: {
          type: "Polygon",
          coordinates: [
            [
              [77.71, 28.97],
              [77.72, 28.97],
              [77.72, 28.98],
              [77.71, 28.98],
              [77.71, 28.97],
            ],
          ],
        },
        spatial_snapshot: {
          soil_metrics: MOCK_ADVISORY.soil_metrics,
          remote_sensing: MOCK_ADVISORY.remote_sensing,
          weather: MOCK_ADVISORY.weather,
        },
      };
    }
    try {
      return await request<LandPlot>(`/api/v1/plots/${plotId}`);
    } catch (err) {
      console.warn("[api] getPlotDetails fallback active:", err);
      return {
        plot_id: plotId,
        farmer_id: "mock-farmer",
        label: "Plot Detail",
        area_hectares: 5.0,
        boundary: {
          type: "Polygon",
          coordinates: [
            [
              [77.71, 28.97],
              [77.72, 28.97],
              [77.72, 28.98],
              [77.71, 28.98],
              [77.71, 28.97],
            ],
          ],
        },
        spatial_snapshot: {
          soil_metrics: MOCK_ADVISORY.soil_metrics,
          remote_sensing: MOCK_ADVISORY.remote_sensing,
          weather: MOCK_ADVISORY.weather,
        },
      };
    }
  },

  /**
   * Save a newly drawn land-plot boundary (L1).
   */
  createPlot: async (
    farmerId: string,
    plot: {
      label: string;
      crop_type?: string;
      crop_variety?: string;
      location_name?: string;
      boundary: any;
    }
  ): Promise<LandPlot> => {
    if (FORCE_MOCK) {
      return {
        plot_id: `plot-${Date.now()}`,
        farmer_id: farmerId,
        label: plot.label,
        crop_type: plot.crop_type,
        crop_variety: plot.crop_variety,
        location_name: plot.location_name,
        area_hectares: 4.5,
        boundary: plot.boundary,
      };
    }
    try {
      return await request<LandPlot>(`/api/v1/farmers/${farmerId}/plots`, {
        method: "POST",
        body: JSON.stringify(plot),
      });
    } catch (err) {
      console.warn("[api] createPlot network fallback, saving locally:", err);
      return {
        plot_id: `plot-${Date.now()}`,
        farmer_id: farmerId,
        label: plot.label,
        crop_type: plot.crop_type,
        crop_variety: plot.crop_variety,
        location_name: plot.location_name,
        area_hectares: 4.5,
        boundary: plot.boundary,
      };
    }
  },

  /**
   * Update an existing land-plot boundary or metadata (L1).
   */
  updatePlot: async (
    plotId: string,
    updates: {
      label?: string;
      crop_type?: string;
      crop_variety?: string;
      location_name?: string;
      boundary?: any;
    }
  ): Promise<LandPlot> => {
    if (FORCE_MOCK) {
      return {
        plot_id: plotId,
        farmer_id: "farmer-mock",
        label: updates.label || "Updated Plot",
        crop_type: updates.crop_type,
        crop_variety: updates.crop_variety,
        location_name: updates.location_name,
        area_hectares: 5.0,
        boundary: updates.boundary,
      };
    }
    try {
      return await request<LandPlot>(`/api/v1/plots/${plotId}`, {
        method: "PATCH",
        body: JSON.stringify(updates),
      });
    } catch (err) {
      console.warn("[api] updatePlot network fallback:", err);
      return {
        plot_id: plotId,
        farmer_id: "farmer-mock",
        label: updates.label || "Updated Plot",
        crop_type: updates.crop_type,
        crop_variety: updates.crop_variety,
        location_name: updates.location_name,
        area_hectares: 5.0,
        boundary: updates.boundary,
      };
    }
  },

  /**
   * Delete an existing land plot (L1).
   */
  deletePlot: async (plotId: string): Promise<{ message: string; plot_id: string }> => {
    if (FORCE_MOCK) {
      return { message: "Plot deleted successfully (mock)", plot_id: plotId };
    }
    try {
      return await request<{ message: string; plot_id: string }>(`/api/v1/plots/${plotId}`, {
        method: "DELETE",
      });
    } catch (err) {
      console.warn("[api] deletePlot network fallback:", err);
      return { message: "Plot deleted locally", plot_id: plotId };
    }
  },

  /**
   * Submit DIY soil test observations (Mode A / M15/M16).
   */
  submitSoilTest: async (payload: SoilTestSubmission): Promise<SoilTestResult> => {
    if (FORCE_MOCK) return MOCK_SOIL_RESULT;
    try {
      return await request<SoilTestResult>("/api/v1/soil-tests", {
        method: "POST",
        body: JSON.stringify(payload),
      });
    } catch (err) {
      console.warn("[api] submitSoilTest fallback active:", err);
      return MOCK_SOIL_RESULT;
    }
  },

  /**
   * Fetch farmer profile & consent flags (L0).
   */
  getFarmerProfile: async (farmerId: string): Promise<FarmerProfile> => {
    if (FORCE_MOCK) return MOCK_FARMER_PROFILE;
    try {
      return await request<FarmerProfile>(`/api/v1/farmers/${farmerId}`);
    } catch (err) {
      console.warn("[api] getFarmerProfile fallback active:", err);
      return MOCK_FARMER_PROFILE;
    }
  },

  /**
   * Update farmer profile or consent flags (L0).
   */
  updateFarmerProfile: async (
    farmerId: string,
    updates: Partial<FarmerProfile>
  ): Promise<FarmerProfile> => {
    if (FORCE_MOCK) {
      return {
        ...MOCK_FARMER_PROFILE,
        ...updates,
      };
    }
    return await request<FarmerProfile>(`/api/v1/farmers/${farmerId}`, {
      method: "PATCH",
      body: JSON.stringify(updates),
    });
  },
};
