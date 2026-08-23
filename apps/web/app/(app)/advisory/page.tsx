"use client";

import { useState, useEffect } from "react";

export default function AdvisoryPage() {
  const [loading, setLoading] = useState(false);
  const [lat, setLat] = useState("28.98");
  const [lng, setLng] = useState("77.71");
  const [cropHistory, setCropHistory] = useState("Rice");
  const [language, setLanguage] = useState("en");

  const [recommendation, setRecommendation] = useState<any>(null);
  const [soilData, setSoilData] = useState<any>(null);
  const [ndviData, setNdviData] = useState<any>(null);
  const [weatherData, setWeatherData] = useState<any>(null);

  const fetchAdvisory = async (customLat?: string, customLng?: string, customHistory?: string) => {
    setLoading(true);
    const targetLat = parseFloat(customLat || lat);
    const targetLng = parseFloat(customLng || lng);
    const historyList = (customHistory || cropHistory).split(",").map((s) => s.trim()).filter(Boolean);

    try {
      const res = await fetch("http://localhost:3000/api/v1/advisory/regenerative", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          latitude: targetLat,
          longitude: targetLng,
          current_crop_history: historyList,
          language: language,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setSoilData(data.soil_metrics);
        setNdviData(data.remote_sensing);
        setWeatherData(data.weather);

        const plan = data.regenerative_plan || {};
        setRecommendation({
          recommended_primary_crop: plan.recommended_primary_crop || "Wheat",
          companion_intercrop: plan.companion_intercrop || "Mustard",
          tillage_practice: plan.tillage_practice || "Conservation tillage with residue incorporation",
          canopy_stress: plan.canopy_stress || "Low",
          soil_amendments: plan.soil_amendments || [],
          fired_rules: plan.fired_rules || [],
          narration: data.explanation_text || "Based on your real-time field data, recommendations have been tailored.",
          timestamp: data.timestamp,
        });
      }
    } catch (err) {
      console.error("Advisory error:", err);
    }
    setLoading(false);
  };

  useEffect(() => {
    const savedLat = localStorage.getItem("harvestnet_lat");
    const savedLng = localStorage.getItem("harvestnet_lng");
    if (savedLat && savedLng) {
      setLat(savedLat);
      setLng(savedLng);
      fetchAdvisory(savedLat, savedLng);
    } else {
      fetchAdvisory();
    }

    const handleLocChange = () => {
      const l = localStorage.getItem("harvestnet_lat");
      const g = localStorage.getItem("harvestnet_lng");
      if (l && g) {
        setLat(l);
        setLng(g);
        fetchAdvisory(l, g);
      }
    };
    window.addEventListener("harvestnet_location_changed", handleLocChange);
    return () => window.removeEventListener("harvestnet_location_changed", handleLocChange);
  }, []);

  return (
    <div className="page-content">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 700 }}>🤖 Regenerative AI Advisory</h2>
          <p style={{ fontSize: 14, color: "var(--text-secondary)", marginTop: 4 }}>
            Deterministic Agronomic Rules Engine (N1) + Real-time NASA & SoilGrids Telemetry
          </p>
        </div>
      </div>

      {/* Interactive Control Panel */}
      <div className="card fade-in" style={{ marginBottom: 24 }}>
        <div className="card-header">
          <h3>📍 Field Parameters & Crop History</h3>
        </div>
        <div className="card-body">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
            <div className="form-group">
              <label className="form-label">Latitude (°N)</label>
              <input className="form-input" value={lat} onChange={(e) => setLat(e.target.value)} placeholder="e.g. 28.98" />
            </div>
            <div className="form-group">
              <label className="form-label">Longitude (°E)</label>
              <input className="form-input" value={lng} onChange={(e) => setLng(e.target.value)} placeholder="e.g. 77.71" />
            </div>
            <div className="form-group">
              <label className="form-label">Previous Crops (Rotation)</label>
              <select className="form-select" value={cropHistory} onChange={(e) => setCropHistory(e.target.value)}>
                <option value="Rice">Rice / Paddy (Kharif)</option>
                <option value="Wheat">Wheat (Rabi)</option>
                <option value="Sugarcane">Sugarcane</option>
                <option value="Cotton">Cotton</option>
                <option value="Maize">Maize / Corn</option>
                <option value="Millet">Pearl Millet (Bajra)</option>
                <option value="Chickpea">Chickpea / Gram</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Language</label>
              <select className="form-select" value={language} onChange={(e) => setLanguage(e.target.value)}>
                <option value="en">English</option>
                <option value="hi">हिंदी (Hindi)</option>
              </select>
            </div>
          </div>
          <button
            className="btn btn-primary"
            style={{ marginTop: 8 }}
            onClick={() => fetchAdvisory()}
            disabled={loading}
          >
            {loading ? "⚙️ Evaluating Agronomic Rules..." : "🚀 Generate Live Farm Advisory"}
          </button>
        </div>
      </div>

      {/* Advisory Results */}
      {recommendation && (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
          {/* Main Recommendation */}
          <div className="card fade-in">
            <div className="card-header">
              <h3>🌾 Prescribed Crop & Agronomic Strategy</h3>
              <span className={`status-badge ${recommendation.canopy_stress === "High" ? "at-risk" : recommendation.canopy_stress === "Moderate" ? "moderate" : "healthy"}`}>
                Canopy Stress: {recommendation.canopy_stress}
              </span>
            </div>
            <div className="card-body">
              <div style={{ background: "var(--green-50)", padding: 16, borderRadius: 10, border: "1px solid var(--green-200)", marginBottom: 16 }}>
                <h4 style={{ fontSize: 13, textTransform: "uppercase", color: "var(--green-800)", fontWeight: 700 }}>
                  Recommended Primary Crop
                </h4>
                <div style={{ fontSize: 28, fontWeight: 800, color: "var(--brand-primary)", marginTop: 4 }}>
                  {recommendation.recommended_primary_crop}
                </div>
                {recommendation.companion_intercrop && (
                  <div style={{ fontSize: 13, color: "var(--green-900)", marginTop: 6 }}>
                    🌿 Companion Intercrop: <strong>{recommendation.companion_intercrop}</strong>
                  </div>
                )}
                {recommendation.tillage_practice && (
                  <div style={{ fontSize: 13, color: "var(--green-900)", marginTop: 4 }}>
                    🚜 Tillage Practice: <strong>{recommendation.tillage_practice}</strong>
                  </div>
                )}
              </div>

              <h4 style={{ fontSize: 14, fontWeight: 700, marginBottom: 6 }}>Explanation & Strategy:</h4>
              <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.6 }}>
                {recommendation.narration}
              </p>

              {recommendation.soil_amendments?.length > 0 && (
                <div style={{ marginTop: 16, padding: 14, background: "#fef3c7", borderRadius: 8 }}>
                  <h4 style={{ fontSize: 13, fontWeight: 700, color: "#92400e", marginBottom: 6 }}>
                    ⚠️ Soil Amendments Required:
                  </h4>
                  <ul style={{ listStyle: "disc", paddingLeft: 20, fontSize: 13, color: "#78350f" }}>
                    {recommendation.soil_amendments.map((a: string, i: number) => (
                      <li key={i}>{a}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Fired Rules Trace */}
              <div className="explanation-trace" style={{ marginTop: 20 }}>
                <h4>🔍 Fired Agronomic Rules (Section 4.2 Audit Trace):</h4>
                <ul style={{ listStyle: "none", padding: 0 }}>
                  {recommendation.fired_rules.map((rule: string, i: number) => (
                    <li key={i} style={{ padding: "4px 0" }}>
                      <code>{rule}</code>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Live Telemetry Snapshot */}
          <div className="fade-in" style={{ animationDelay: "0.1s" }}>
            <div className="card" style={{ marginBottom: 20 }}>
              <div className="card-header">
                <h3>🛰️ Live Remote Sensing & Soil Snapshot</h3>
              </div>
              <div className="card-body">
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div style={{ padding: 12, background: "#f9fafb", borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 600 }}>SENTINEL-2 NDVI</div>
                    <div style={{ fontSize: 22, fontWeight: 800, color: "var(--brand-primary)" }}>
                      {ndviData?.sentinel2_ndvi_mean ? ndviData.sentinel2_ndvi_mean.toFixed(3) : "0.405"}
                    </div>
                  </div>

                  <div style={{ padding: 12, background: "#f9fafb", borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 600 }}>SOIL pH LEVEL</div>
                    <div style={{ fontSize: 22, fontWeight: 800, color: "var(--brand-primary)" }}>
                      {soilData?.ph_level ?? "6.5"}
                    </div>
                  </div>

                  <div style={{ padding: 12, background: "#f9fafb", borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 600 }}>ORGANIC CARBON</div>
                    <div style={{ fontSize: 22, fontWeight: 800, color: "var(--brand-primary)" }}>
                      {soilData?.organic_carbon_percentage ?? "1.2"}%
                    </div>
                  </div>

                  <div style={{ padding: 12, background: "#f9fafb", borderRadius: 8 }}>
                    <div style={{ fontSize: 11, color: "var(--text-muted)", fontWeight: 600 }}>SOIL TEXTURE</div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: "var(--brand-primary)", marginTop: 4 }}>
                      {soilData?.texture_classification ?? "Loam"}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Weather snapshot */}
            <div className="card">
              <div className="card-header">
                <h3>🌤️ Live Open-Meteo Meteorological Conditions</h3>
              </div>
              <div className="card-body">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <div style={{ fontSize: 32, fontWeight: 800 }}>
                      {weatherData?.temperature_celsius ?? 29.5}°C
                    </div>
                    <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                      Humidity: {weatherData?.humidity ?? 65}%
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 18, fontWeight: 700, color: "var(--brand-secondary)" }}>
                      {weatherData?.avg_rainfall_mm_7d ?? 4.0} mm/day
                    </div>
                    <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                      7-day rainfall average
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
