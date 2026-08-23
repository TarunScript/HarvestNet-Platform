"use client";

import { useState } from "react";

/**
 * Soil Health page — Screen 6 in the reference UI.
 * Circular score gauge + key parameters + recommendations.
 * Also includes DIY Soil Test form (M16 UI).
 */
export default function SoilHealthPage() {
  const [showDIYForm, setShowDIYForm] = useState(false);
  const [diyResult, setDiyResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const [jarSand, setJarSand] = useState("40");
  const [jarSilt, setJarSilt] = useState("35");
  const [jarClay, setJarClay] = useState("25");
  const [phBand, setPhBand] = useState("yellow_green");
  const [omBand, setOmBand] = useState("medium");
  const [drainMins, setDrainMins] = useState("12");

  const handleDIYSubmit = async () => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:3000/api/v1/soil-tests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          farmer_id: "demo-farmer-001",
          method: "diy_manual",
          observed_inputs: {
            jar_test_ratio: {
              sand_pct: parseFloat(jarSand),
              silt_pct: parseFloat(jarSilt),
              clay_pct: parseFloat(jarClay),
            },
            ph_strip_color_band: phBand,
            soil_color_om_band: omBand,
            drainage_test_minutes: parseInt(drainMins),
          },
        }),
      });
      if (res.ok) {
        setDiyResult(await res.json());
      }
    } catch {
      // Demo fallback
      setDiyResult({
        soil_metrics: { ph_level: 6.8, organic_carbon_percentage: 1.2, texture_classification: "Loam" },
        confidence: "diy-estimate",
        fired_rules: ["diy_jar_test_loam", "diy_ph_strip_yellow_green", "ph_normal", "oc_adequate"],
        soil_amendments: [],
        suitable_crops: ["Wheat", "Maize", "Rice", "Soybean"],
        explanation_text: "Your soil is in good condition. pH is in the healthy range and organic carbon is adequate.",
      });
    }
    setLoading(false);
  };

  const params = [
    { label: "pH", value: "6.4", indicator: "Optimal", indicatorClass: "optimal" },
    { label: "Organic Carbon", value: "0.82%", indicator: "Medium", indicatorClass: "medium" },
    { label: "Nitrogen (N)", value: "245 kg/ha", indicator: "High", indicatorClass: "high" },
    { label: "Phosphorus (P)", value: "18 kg/ha", indicator: "Medium", indicatorClass: "medium" },
    { label: "Potassium (K)", value: "210 kg/ha", indicator: "Medium", indicatorClass: "medium" },
  ];

  return (
    <div className="page-content">
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 700 }}>🧪 Soil Health</h2>
          <p style={{ fontSize: 14, color: "var(--text-secondary)", marginTop: 4 }}>
            Know your soil better
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowDIYForm(!showDIYForm)}>
          {showDIYForm ? "← Back to Overview" : "🧪 Take DIY Soil Test"}
        </button>
      </div>

      {!showDIYForm ? (
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
          {/* Score Circle + Params */}
          <div className="card fade-in">
            <div className="card-header">
              <h3>Soil Health Score</h3>
            </div>
            <div className="card-body">
              <div className="soil-score-circle">
                <div className="soil-score-value">78</div>
                <div className="soil-score-label">Good</div>
              </div>

              <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12, color: "var(--text-secondary)" }}>
                Key Parameters
              </h4>
              {params.map((p, i) => (
                <div key={i} className="param-bar">
                  <span className="param-label">{p.label}</span>
                  <span className="param-value">{p.value}</span>
                  <span className={`param-indicator ${p.indicatorClass}`}>{p.indicator}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Recommendations */}
          <div className="card fade-in" style={{ animationDelay: "0.1s" }}>
            <div className="card-header">
              <h3>Recommendations</h3>
            </div>
            <div className="card-body">
              <div style={{ padding: 16, background: "var(--green-50)", borderRadius: 8, marginBottom: 16 }}>
                <p style={{ fontSize: 14, color: "var(--green-800)" }}>
                  🌱 Add compost or FYM to improve organic carbon.
                </p>
              </div>
              <div style={{ padding: 16, background: "#eff6ff", borderRadius: 8, marginBottom: 16 }}>
                <p style={{ fontSize: 14, color: "#1e40af" }}>
                  💧 Consider balanced NPK fertilization for the next season.
                </p>
              </div>
              <div style={{ padding: 16, background: "#fef3c7", borderRadius: 8 }}>
                <p style={{ fontSize: 14, color: "#92400e" }}>
                  ⚠️ Nitrogen levels are high — reduce urea application by 20%.
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* DIY Soil Test Form — M16 UI */
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
          <div className="card fade-in">
            <div className="card-header">
              <h3>🧪 DIY Soil Test — Manual Entry</h3>
            </div>
            <div className="card-body">
              <div style={{ marginBottom: 20 }}>
                <h4 style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>Jar Test Ratios (%)</h4>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Sand %</label>
                    <input className="form-input" type="number" value={jarSand} onChange={(e) => setJarSand(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Silt %</label>
                    <input className="form-input" type="number" value={jarSilt} onChange={(e) => setJarSilt(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Clay %</label>
                    <input className="form-input" type="number" value={jarClay} onChange={(e) => setJarClay(e.target.value)} />
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">pH Strip Colour Band</label>
                <select className="form-select" value={phBand} onChange={(e) => setPhBand(e.target.value)}>
                  <option value="dark_red">Dark Red (pH 3.0–4.0)</option>
                  <option value="red">Red (pH 4.0–5.0)</option>
                  <option value="orange_red">Orange Red (pH 5.0–5.5)</option>
                  <option value="orange">Orange (pH 5.5–6.5)</option>
                  <option value="yellow">Yellow (pH 6.0–6.5)</option>
                  <option value="yellow_green">Yellow Green (pH 6.5–7.0)</option>
                  <option value="light_green">Light Green (pH 7.0–7.5)</option>
                  <option value="green">Green (pH 7.0–8.0)</option>
                  <option value="dark_green">Dark Green (pH 8.0–8.5)</option>
                  <option value="blue">Blue (pH 9.0–10.0)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Soil Colour / OM Band</label>
                <select className="form-select" value={omBand} onChange={(e) => setOmBand(e.target.value)}>
                  <option value="very_dark">Very Dark (High organic matter)</option>
                  <option value="dark">Dark (Good organic matter)</option>
                  <option value="medium_dark">Medium Dark</option>
                  <option value="medium">Medium (Moderate)</option>
                  <option value="light">Light (Low organic matter)</option>
                  <option value="very_light">Very Light (Very low)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Drainage Test (minutes for water to absorb)</label>
                <input className="form-input" type="number" value={drainMins} onChange={(e) => setDrainMins(e.target.value)} />
              </div>

              <button className="btn btn-primary" style={{ width: "100%", marginTop: 8 }} onClick={handleDIYSubmit} disabled={loading}>
                {loading ? "Analyzing..." : "Submit Soil Test"}
              </button>
            </div>
          </div>

          {/* DIY Results */}
          <div className="fade-in" style={{ animationDelay: "0.1s" }}>
            {diyResult ? (
              <div className="card">
                <div className="card-header">
                  <h3>Soil Test Results</h3>
                  <span className="status-badge" style={{ background: "#dbeafe", color: "#1e40af" }}>
                    {diyResult.confidence}
                  </span>
                </div>
                <div className="card-body">
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 16 }}>
                    <div style={{ textAlign: "center", padding: 16, background: "#f9fafb", borderRadius: 8 }}>
                      <div style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 600 }}>pH</div>
                      <div style={{ fontSize: 24, fontWeight: 800 }}>{diyResult.soil_metrics?.ph_level}</div>
                    </div>
                    <div style={{ textAlign: "center", padding: 16, background: "#f9fafb", borderRadius: 8 }}>
                      <div style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 600 }}>Org. Carbon</div>
                      <div style={{ fontSize: 24, fontWeight: 800 }}>{diyResult.soil_metrics?.organic_carbon_percentage}%</div>
                    </div>
                    <div style={{ textAlign: "center", padding: 16, background: "#f9fafb", borderRadius: 8 }}>
                      <div style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 600 }}>Texture</div>
                      <div style={{ fontSize: 16, fontWeight: 700 }}>{diyResult.soil_metrics?.texture_classification}</div>
                    </div>
                  </div>

                  {diyResult.soil_amendments?.length > 0 && (
                    <div style={{ padding: 16, background: "#fef3c7", borderRadius: 8, marginBottom: 16 }}>
                      <h4 style={{ fontSize: 13, fontWeight: 600, color: "#92400e", marginBottom: 8 }}>Amendments Needed</h4>
                      <ul style={{ listStyle: "disc", paddingLeft: 20, fontSize: 13 }}>
                        {diyResult.soil_amendments.map((a: string, i: number) => <li key={i}>{a}</li>)}
                      </ul>
                    </div>
                  )}

                  {diyResult.suitable_crops?.length > 0 && (
                    <div style={{ padding: 16, background: "var(--green-50)", borderRadius: 8, marginBottom: 16 }}>
                      <h4 style={{ fontSize: 13, fontWeight: 600, color: "var(--green-800)", marginBottom: 8 }}>Suitable Crops</h4>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                        {diyResult.suitable_crops.map((c: string, i: number) => (
                          <span key={i} className="status-badge healthy">{c}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  {diyResult.fired_rules && (
                    <div className="explanation-trace">
                      <h4>Rules Applied</h4>
                      <ul style={{ listStyle: "none", padding: 0 }}>
                        {diyResult.fired_rules.map((r: string, i: number) => (
                          <li key={i}>{r.replace(/_/g, " ")}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="card">
                <div className="card-body" style={{ textAlign: "center", padding: 48, color: "var(--text-muted)" }}>
                  <div style={{ fontSize: 48, marginBottom: 16 }}>🧪</div>
                  <h3 style={{ fontSize: 16, fontWeight: 600, color: "var(--text-secondary)" }}>
                    Submit your soil test to see results
                  </h3>
                  <p style={{ fontSize: 13, marginTop: 8 }}>
                    Fill in the form and click Submit to get your soil analysis.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
