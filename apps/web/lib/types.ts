/**
 * Canonical data models and API contract interfaces for HarvestNet Web.
 * Fully aligned with @harvestnet/schemas.
 */

export type CanopyStress = "Low" | "Moderate" | "High";

export interface SoilMetrics {
  ph_level: number;
  organic_carbon_percentage: number;
  texture_classification: string;
}

export interface RemoteSensing {
  sentinel2_ndvi_mean: number;
}

export interface WeatherMetrics {
  temperature_celsius: number;
  humidity: number;
  avg_rainfall_mm_7d: number;
}

export interface RegenerativePlan {
  recommended_primary_crop: string;
  companion_intercrop?: string;
  tillage_practice?: string;
  canopy_stress: CanopyStress;
  soil_amendments: string[];
  fired_rules: string[];
}

export interface AdvisoryRequest {
  latitude: number;
  longitude: number;
  current_crop_history: string[];
  language?: string;
}

export interface AdvisoryResponse {
  soil_metrics: SoilMetrics;
  remote_sensing: RemoteSensing;
  weather: WeatherMetrics;
  regenerative_plan: RegenerativePlan;
  explanation_text: string;
  timestamp: string;
}

export interface DiagnosisRequest {
  image_data: string; // base64 string without data prefix
  crop: string;
  latitude: number;
  longitude: number;
}

export interface DiagnosisResponse {
  event_id?: string;
  identified_condition: string;
  confidence_score: number;
  remedy_text: string;
  escalate_to_extension_officer: boolean;
  nearest_kvk?: string;
  timestamp?: string;
}

export type OutbreakSeverity = "High" | "Moderate" | "Watch";

export interface OutbreakAlert {
  alert_id: string;
  geohash5km: string;
  condition: string;
  severity: OutbreakSeverity;
  farmer_report_count: number;
  advisory?: string;
  first_reported_at?: string;
  last_updated_at?: string;
}

export interface GeoJSONPolygon {
  type: "Polygon";
  coordinates: number[][][]; // [ [ [lng, lat], [lng, lat], ... ] ]
}

export interface LandPlot {
  plot_id: string;
  farmer_id: string;
  label: string;
  crop_type?: string;
  crop_variety?: string;
  location_name?: string;
  is_default?: boolean;
  area_hectares: number;
  boundary: GeoJSONPolygon;
  created_at?: string;
  updated_at?: string;
  spatial_snapshot?: {
    soil_metrics?: SoilMetrics;
    remote_sensing?: RemoteSensing;
    weather?: WeatherMetrics;
  };
}

export interface PlotItem {
  id: string;
  name: string;
  crop: string;
  variety?: string;
  isDefault?: boolean;
  status: "Healthy" | "Moderate" | "At Risk";
  statusClass: "healthy" | "moderate" | "at-risk";
  ndvi: number;
  area: string;
  locationName?: string;
  raw?: Partial<LandPlot>;
}

export interface ObservedInputs {
  jar_test_ratio: {
    sand_pct: number;
    silt_pct: number;
    clay_pct: number;
  };
  ph_strip_color_band: string;
  soil_color_om_band: string;
  drainage_test_minutes: number;
}

export interface SoilTestSubmission {
  farmer_id: string;
  method: "diy_manual" | "lab_certified";
  observed_inputs: ObservedInputs;
}

export interface SoilTestResult {
  result_id?: string;
  soil_metrics: SoilMetrics;
  confidence: string;
  fired_rules: string[];
  soil_amendments: string[];
  suitable_crops: string[];
  explanation_text: string;
  timestamp?: string;
}

export interface FarmerConsent {
  data_sharing_with_partners: boolean;
  climate_trend_aggregation: boolean;
}

export interface FarmerProfile {
  farmer_id: string;
  display_name: string;
  preferred_language: "en" | "hi";
  home_region_geohash5km: string;
  plot_ids: string[];
  consent: FarmerConsent;
  created_at?: string;
  updated_at?: string;
}
