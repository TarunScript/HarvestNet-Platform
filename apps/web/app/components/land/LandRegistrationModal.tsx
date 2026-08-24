"use client";

import { useState, useCallback } from "react";
import { Search, MapPin, Sprout, Check, Layers, Sparkles, X, Plus } from "lucide-react";
import { searchLocationOSM, GeocodingResult } from "@/lib/geocoding";
import { PlotItem } from "@/lib/types";
import { useLanguage } from "@/hooks/useLanguage";

interface LandRegistrationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPlotCreated: (newPlot: PlotItem) => void;
  createPlot: (farmerId: string, plot: { label: string; boundary: any }) => Promise<any>;
  farmerId: string;
}

export default function LandRegistrationModal({
  isOpen,
  onClose,
  onPlotCreated,
  createPlot,
  farmerId,
}: LandRegistrationModalProps) {
  const { t } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<GeocodingResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<GeocodingResult | null>({
    place_id: 1,
    osm_id: 1,
    display_name: "Mawana, Meerut, Uttar Pradesh, India",
    name: "Mawana, Meerut",
    lat: 29.105,
    lng: 77.925,
    type: "town",
    country: "India",
    state: "Uttar Pradesh",
  });

  const [plotName, setPlotName] = useState("North Canal Field");
  const [crop, setCrop] = useState("Wheat");
  const [areaAcres, setAreaAcres] = useState("6.5");
  const [soilType, setSoilType] = useState("Loam");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSearch = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    const results = await searchLocationOSM(searchQuery);
    setSearchResults(results);
    setIsSearching(false);
  }, [searchQuery]);

  const handleSelectResult = (item: GeocodingResult) => {
    setSelectedLocation(item);
    setSearchResults([]);
    setSearchQuery(item.name);
    setPlotName(`${item.name} ${crop} Field`);
  };

  const handleSavePlot = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const lat = selectedLocation?.lat ?? 28.98;
    const lng = selectedLocation?.lng ?? 77.71;
    const delta = 0.003; // Approx bounding box for the field

    const boundary: { type: "Polygon"; coordinates: [number, number][][] } = {
      type: "Polygon",
      coordinates: [
        [
          [lng - delta, lat - delta],
          [lng + delta, lat - delta],
          [lng + delta, lat + delta],
          [lng - delta, lat + delta],
          [lng - delta, lat - delta],
        ],
      ],
    };

    try {
      const areaHectares = (parseFloat(areaAcres) || 5) / 2.471;
      const res = await createPlot(farmerId, {
        label: plotName,
        boundary,
      });

      const newPlotItem: PlotItem = {
        id: res?.plot_id || `plot-${Date.now()}`,
        name: plotName,
        crop: crop,
        status: "Healthy",
        statusClass: "healthy",
        ndvi: 0.64,
        area: `${areaAcres} acres`,
        raw: {
          plot_id: res?.plot_id || `plot-${Date.now()}`,
          farmer_id: farmerId,
          label: plotName,
          area_hectares: areaHectares,
          boundary,
          location_name: selectedLocation?.name || "India",
        },
      };

      onPlotCreated(newPlotItem);
      onClose();
    } catch (err) {
      console.error("Failed to register field:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="land-modal-overlay">
      <div className="land-modal-card">
        <div className="land-modal-header">
          <div className="land-header-left">
            <div className="land-header-icon">
              <Layers size={20} />
            </div>
            <div>
              <h3>{t("land_add_new")}</h3>
              <p>{t("mascot_loc_search")}</p>
            </div>
          </div>
          <button className="land-modal-close" onClick={onClose} aria-label={t("cancel")}>
            <X size={20} />
          </button>
        </div>

        <div className="land-modal-body">
          {/* Step 1: Search Village / City */}
          <div className="land-section">
            <label className="land-label">
              <span>1. {t("search_area_placeholder")}</span>
            </label>
            <form onSubmit={handleSearch} className="land-search-bar">
              <Search size={18} className="land-search-icon" />
              <input
                type="text"
                placeholder={t("search_area_placeholder")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <button type="submit" className="land-search-btn" disabled={isSearching}>
                {isSearching ? t("loading") : t("continue")}
              </button>
            </form>

            {/* Search Suggestions Dropdown */}
            {searchResults.length > 0 && (
              <div className="land-search-results">
                {searchResults.map((r) => (
                  <div
                    key={r.place_id}
                    className="land-result-item"
                    onClick={() => handleSelectResult(r)}
                  >
                    <MapPin size={16} className="land-pin-icon" />
                    <div>
                      <strong>{r.name}</strong>
                      <span>{r.display_name}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Selected Location Pill */}
            {selectedLocation && (
              <div className="land-selected-loc">
                <MapPin size={16} />
                <span>
                  <strong>{selectedLocation.name}</strong> ({selectedLocation.lat.toFixed(4)}, {selectedLocation.lng.toFixed(4)})
                </span>
                <span className="land-country-badge">{selectedLocation.country || "GPS"}</span>
              </div>
            )}
          </div>

          {/* Step 2: Field Parameters */}
          <form onSubmit={handleSavePlot} className="land-params-grid">
            <div className="land-input-group">
              <label>{t("land_field_name")}</label>
              <input
                type="text"
                value={plotName}
                onChange={(e) => setPlotName(e.target.value)}
                placeholder={t("land_field_name_placeholder")}
                required
              />
            </div>

            <div className="land-input-group">
              <label>{t("land_crop_type")}</label>
              <select value={crop} onChange={(e) => setCrop(e.target.value)}>
                <option value="Wheat">🌾 {t("crop_wheat") || "Wheat"}</option>
                <option value="Paddy">🌾 {t("crop_rice") || "Rice / Paddy"}</option>
                <option value="Sugarcane">🎋 {t("crop_sugarcane") || "Sugarcane"}</option>
                <option value="Maize">🌽 {t("crop_maize") || "Maize / Corn"}</option>
                <option value="Soybean">🌱 {t("crop_soybean") || "Soybean"}</option>
                <option value="Mustard">🌼 {t("crop_mustard") || "Mustard"}</option>
                <option value="Cotton">☁️ {t("crop_cotton") || "Cotton"}</option>
                <option value="Coffee">☕ {t("crop_coffee") || "Coffee"}</option>
                <option value="Cassava">🥔 {t("crop_cassava") || "Cassava"}</option>
              </select>
            </div>

            <div className="land-input-group">
              <label>{t("land_area")}</label>
              <input
                type="number"
                step="0.1"
                min="0.5"
                value={areaAcres}
                onChange={(e) => setAreaAcres(e.target.value)}
                required
              />
            </div>

            <div className="land-input-group">
              <label>{t("soil_health_diagnostic")}</label>
              <select value={soilType} onChange={(e) => setSoilType(e.target.value)}>
                <option value="Loam">Balanced Loam</option>
                <option value="Clay Loam">Clay Loam (High Moisture)</option>
                <option value="Sandy Loam">Sandy Loam (Fast Drainage)</option>
                <option value="Black Cotton">Black Cotton Soil (Regur)</option>
                <option value="Alluvial">Alluvial Deep Soil</option>
              </select>
            </div>

            <div className="land-actions">
              <button type="button" className="land-cancel-btn" onClick={onClose}>
                {t("cancel")}
              </button>
              <button type="submit" className="land-submit-btn" disabled={isSubmitting}>
                <Plus size={16} />
                {isSubmitting ? t("loading") : t("save_field")}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
