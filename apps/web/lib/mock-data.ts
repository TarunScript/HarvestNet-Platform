/**
 * Mock fallback data for offline and decoupled UI/UX development.
 */

import {
  AdvisoryResponse,
  DiagnosisResponse,
  OutbreakAlert,
  PlotItem,
  SoilTestResult,
  FarmerProfile,
} from "./types";

export const DEMO_FARMER_ID = "c4bed886-5f17-4442-b1b2-32eaaca1a744";

export const MOCK_ADVISORY: AdvisoryResponse = {
  soil_metrics: {
    ph_level: 6.5,
    organic_carbon_percentage: 1.2,
    texture_classification: "Loam",
  },
  remote_sensing: {
    sentinel2_ndvi_mean: 0.62,
  },
  weather: {
    temperature_celsius: 28.5,
    humidity: 65,
    avg_rainfall_mm_7d: 4.2,
  },
  regenerative_plan: {
    recommended_primary_crop: "Wheat",
    companion_intercrop: "Mustard",
    tillage_practice: "Conservation tillage with residue incorporation",
    canopy_stress: "Low",
    soil_amendments: [
      "Apply Farm Yard Manure (FYM) @ 5 tonnes/ha to sustain organic carbon",
    ],
    fired_rules: [
      "ph_optimal (6.0 - 7.5)",
      "oc_adequate (> 0.75%)",
      "rainfall_moderate (2 - 8 mm/day)",
      "ndvi_healthy (> 0.50)",
      "rotation_rice_to_wheat",
    ],
  },
  explanation_text:
    "Based on real-time soil pH of 6.5, organic carbon of 1.2%, and Sentinel-2 NDVI of 0.62, your field is in prime condition for a Wheat rotation with Mustard companion planting.",
  timestamp: new Date().toISOString(),
};

export const MOCK_DIAGNOSIS_HEALTHY: DiagnosisResponse = {
  event_id: "diag-mock-001",
  identified_condition: "Healthy Crop Canopy",
  confidence_score: 0.94,
  remedy_text: "No pathogen detected. Continue scheduled irrigation and nutrient cycles.",
  escalate_to_extension_officer: false,
  nearest_kvk: "Meerut Krishi Vigyan Kendra (2.3 km)",
  timestamp: new Date().toISOString(),
};

export const MOCK_DIAGNOSIS_DISEASE: DiagnosisResponse = {
  event_id: "diag-mock-002",
  identified_condition: "Yellow Rust (Puccinia striiformis)",
  confidence_score: 0.88,
  remedy_text:
    "Apply Propiconazole 25% EC @ 1ml/L of water. Spray during clear weather. Use certified rust-resistant seed varieties for next season.",
  escalate_to_extension_officer: false,
  nearest_kvk: "Meerut Krishi Vigyan Kendra (2.3 km)",
  timestamp: new Date().toISOString(),
};

export const MOCK_ALERTS: OutbreakAlert[] = [
  {
    alert_id: "alert-001",
    geohash5km: "ttpkb",
    condition: "Yellow Rust in Wheat",
    severity: "High",
    farmer_report_count: 23,
    advisory:
      "Multiple confirmed cases of Yellow Rust in Meerut district. Inspect lower foliage immediately and apply preventive fungicide.",
    first_reported_at: new Date(Date.now() - 2 * 86400000).toISOString(),
    last_updated_at: new Date().toISOString(),
  },
  {
    alert_id: "alert-002",
    geohash5km: "ttpkb",
    condition: "Fall Armyworm Warning",
    severity: "Moderate",
    farmer_report_count: 7,
    advisory:
      "Isolated sightings reported in neighboring blocks. Pheromone trap monitoring advised.",
    first_reported_at: new Date(Date.now() - 4 * 86400000).toISOString(),
    last_updated_at: new Date().toISOString(),
  },
];

export const MOCK_PLOTS: PlotItem[] = [
  {
    id: "plot-001",
    name: "North Field",
    crop: "Wheat",
    locationName: "Bengaluru, Karnataka",
    status: "Healthy",
    statusClass: "healthy",
    ndvi: 0.62,
    area: "12.5 acres",
    raw: {
      location_name: "Bengaluru, Karnataka",
      boundary: {
        type: "Polygon",
        coordinates: [
          [
            [77.7025, 28.9812],
            [77.7058, 28.9808],
            [77.7088, 28.9822],
            [77.7095, 28.9855],
            [77.7072, 28.9878],
            [77.7038, 28.9872],
            [77.7018, 28.9845],
            [77.7025, 28.9812],
          ],
        ],
      },
      spatial_snapshot: {
        soil_metrics: {
          ph_level: 6.7,
          organic_carbon_percentage: 0.85,
          texture_classification: "Loam",
        },
      },
    },
  },
  {
    id: "plot-002",
    name: "East Field",
    crop: "Rice",
    locationName: "Mysuru, Karnataka",
    status: "Moderate",
    statusClass: "moderate",
    ndvi: 0.45,
    area: "8.3 acres",
    raw: {
      location_name: "Mysuru, Karnataka",
      boundary: {
        type: "Polygon",
        coordinates: [
          [
            [77.6940, 28.9710],
            [77.6995, 28.9725],
            [77.7030, 28.9750],
            [77.7015, 28.9772],
            [77.6970, 28.9755],
            [77.6925, 28.9730],
            [77.6940, 28.9710],
          ],
        ],
      },
      spatial_snapshot: {
        soil_metrics: {
          ph_level: 6.4,
          organic_carbon_percentage: 0.72,
          texture_classification: "Clay Loam",
        },
      },
    },
  },
  {
    id: "plot-003",
    name: "River Field",
    crop: "Sugarcane",
    locationName: "Nashik, Maharashtra",
    status: "At Risk",
    statusClass: "at-risk",
    ndvi: 0.28,
    area: "15.0 acres",
    raw: {
      location_name: "Nashik, Maharashtra",
      boundary: {
        type: "Polygon",
        coordinates: [
          [
            [77.7120, 28.9910],
            [77.7165, 28.9895],
            [77.7198, 28.9925],
            [77.7185, 28.9968],
            [77.7142, 28.9982],
            [77.7108, 28.9950],
            [77.7120, 28.9910],
          ],
        ],
      },
      spatial_snapshot: {
        soil_metrics: {
          ph_level: 7.2,
          organic_carbon_percentage: 0.95,
          texture_classification: "Sandy Loam",
        },
      },
    },
  },
];

export const MOCK_SOIL_RESULT: SoilTestResult = {
  result_id: "soil-test-mock-001",
  soil_metrics: {
    ph_level: 6.8,
    organic_carbon_percentage: 1.2,
    texture_classification: "Loam",
  },
  confidence: "diy-estimate",
  fired_rules: [
    "diy_jar_test_loam",
    "diy_ph_strip_yellow_green",
    "ph_normal",
    "oc_adequate",
  ],
  soil_amendments: [],
  suitable_crops: ["Wheat", "Maize", "Rice", "Soybean", "Mustard"],
  explanation_text:
    "Your soil texture is balanced loam with optimal pH 6.8 and adequate organic carbon. Suitable for high-yield cereal rotations.",
  timestamp: new Date().toISOString(),
};

export const MOCK_FARMER_PROFILE: FarmerProfile = {
  farmer_id: DEMO_FARMER_ID,
  display_name: "Arjun Kumar",
  preferred_language: "en",
  home_region_geohash5km: "ttpkb",
  plot_ids: ["plot-001", "plot-002", "plot-003"],
  consent: {
    data_sharing_with_partners: true,
    climate_trend_aggregation: true,
  },
};
