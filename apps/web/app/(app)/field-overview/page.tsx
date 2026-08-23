"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

const DEMO_FARMER_ID = "c4bed886-5f17-4442-b1b2-32eaaca1a744";

interface PlotItem {
  id: string;
  name: string;
  crop: string;
  status: string;
  statusClass: string;
  ndvi: number;
  area: string;
}

export default function FieldOverviewPage() {
  const [plots, setPlots] = useState<PlotItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const [newCrop, setNewCrop] = useState("Wheat");
  const [selectedPlot, setSelectedPlot] = useState<any>(null);

  const fetchPlots = async () => {
    setLoading(true);
    try {
      const res = await fetch(`http://localhost:3000/api/v1/farmers/${DEMO_FARMER_ID}/plots`);
      if (res.ok) {
        const data = await res.json();
        if (data.plots && data.plots.length > 0) {
          const plotDetails = await Promise.all(
            data.plots.map(async (p: any) => {
              try {
                const detailRes = await fetch(`http://localhost:3000/api/v1/plots/${p.plot_id}`);
                const detail = detailRes.ok ? await detailRes.json() : {};
                const ndvi = detail.spatial_snapshot?.remote_sensing?.sentinel2_ndvi_mean ?? 0.55;
                const status = ndvi > 0.6 ? "Healthy" : ndvi >= 0.3 ? "Moderate" : "At Risk";
                const statusClass = ndvi > 0.6 ? "healthy" : ndvi >= 0.3 ? "moderate" : "at-risk";
                return {
                  id: p.plot_id,
                  name: p.label || "Plot",
                  crop: p.label?.includes("Wheat") ? "Wheat" : p.label?.includes("Sugarcane") ? "Sugarcane" : "Paddy",
                  status,
                  statusClass,
                  ndvi: parseFloat(ndvi.toFixed(2)),
                  area: `${(p.area_hectares * 2.471).toFixed(1)} acres`,
                  raw: detail,
                };
              } catch {
                return {
                  id: p.plot_id,
                  name: p.label || "Plot",
                  crop: "Wheat",
                  status: "Healthy",
                  statusClass: "healthy",
                  ndvi: 0.62,
                  area: `${(p.area_hectares * 2.471).toFixed(1)} acres`,
                };
              }
            })
          );
          setPlots(plotDetails);
          setSelectedPlot(plotDetails[0]);
        } else {
          loadFallbackPlots();
        }
      } else {
        loadFallbackPlots();
      }
    } catch {
      loadFallbackPlots();
    }
    setLoading(false);
  };

  const loadFallbackPlots = () => {
    setPlots([
      { id: "1", name: "North Field (Wheat)", crop: "Wheat", status: "Healthy", statusClass: "healthy", ndvi: 0.62, area: "12.5 acres" },
      { id: "2", name: "South Canal Plot (Sugarcane)", crop: "Sugarcane", status: "Moderate", statusClass: "moderate", ndvi: 0.45, area: "8.3 acres" },
    ]);
  };

  useEffect(() => {
    fetchPlots();
  }, []);

  const handleCreatePlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLabel) return;

    try {
      const res = await fetch(`http://localhost:3000/api/v1/farmers/${DEMO_FARMER_ID}/plots`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: `${newLabel} (${newCrop})`,
          boundary: {
            type: "Polygon",
            coordinates: [
              [
                [77.71 + Math.random() * 0.01, 28.97 + Math.random() * 0.01],
                [77.72 + Math.random() * 0.01, 28.97 + Math.random() * 0.01],
                [77.72 + Math.random() * 0.01, 28.98 + Math.random() * 0.01],
                [77.71 + Math.random() * 0.01, 28.98 + Math.random() * 0.01],
                [77.71 + Math.random() * 0.01, 28.97 + Math.random() * 0.01],
              ],
            ],
          },
        }),
      });
      if (res.ok) {
        setNewLabel("");
        setShowAddModal(false);
        fetchPlots();
      }
    } catch (err) {
      console.error("Failed to create plot:", err);
    }
  };

  return (
    <div className="page-content">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 700 }}>🌾 Field Overview</h2>
          <p style={{ fontSize: 14, color: "var(--text-secondary)", marginTop: 4 }}>
            Monitor your registered parcels and satellite NDVI in real-time
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
          + Add New Field
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24 }}>
        {/* Map View */}
        <div className="card fade-in">
          <div className="card-header">
            <h3>Satellite Vegetation Map</h3>
            {selectedPlot && (
              <span className="status-badge" style={{ background: "#dcfce7", color: "#15803d" }}>
                {selectedPlot.name}
              </span>
            )}
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            <div style={{
              height: 340,
              background: "radial-gradient(circle at center, #1b4332 0%, #2d6a4f 60%, #40916c 100%)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              fontSize: 14,
              position: "relative",
              padding: 20,
              textAlign: "center"
            }}>
              <div style={{ fontSize: 52, marginBottom: 8 }}>🛰️</div>
              <p style={{ fontWeight: 700, fontSize: 16 }}>Live Sentinel-2 Imagery Active</p>
              <p style={{ opacity: 0.85, fontSize: 13, maxWidth: 360, marginTop: 4 }}>
                Coordinates: 28.98°N, 77.71°E (Meerut District)
              </p>
              {selectedPlot?.raw?.spatial_snapshot && (
                <div style={{
                  marginTop: 16,
                  background: "rgba(0,0,0,0.4)",
                  backdropFilter: "blur(6px)",
                  padding: "10px 16px",
                  borderRadius: 10,
                  fontSize: 12,
                  display: "flex",
                  gap: 16
                }}>
                  <span>🌱 NDVI: <strong>{selectedPlot.raw.spatial_snapshot.remote_sensing?.sentinel2_ndvi_mean}</strong></span>
                  <span>🧪 pH: <strong>{selectedPlot.raw.spatial_snapshot.soil_metrics?.ph_level}</strong></span>
                  <span>🌡️ Temp: <strong>{selectedPlot.raw.spatial_snapshot.weather?.temperature_celsius}°C</strong></span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Field List */}
        <div className="card fade-in" style={{ animationDelay: "0.1s" }}>
          <div className="card-header">
            <h3>Registered Plots ({plots.length})</h3>
            <button className="btn btn-secondary" style={{ fontSize: 12, padding: "4px 10px" }} onClick={fetchPlots}>
              🔄 Refresh
            </button>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            <table className="field-table">
              <thead>
                <tr>
                  <th></th>
                  <th>Field</th>
                  <th>Crop</th>
                  <th>Status</th>
                  <th>NDVI</th>
                  <th>Area</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {plots.map((f) => (
                  <tr
                    key={f.id}
                    style={{ cursor: "pointer", background: selectedPlot?.id === f.id ? "var(--green-50)" : undefined }}
                    onClick={() => setSelectedPlot(f)}
                  >
                    <td>
                      <span style={{
                        width: 10, height: 10, borderRadius: "50%",
                        background: f.statusClass === "healthy" ? "var(--status-healthy)" : f.statusClass === "moderate" ? "var(--status-moderate)" : "var(--status-at-risk)",
                        display: "inline-block",
                      }} />
                    </td>
                    <td style={{ fontWeight: 600 }}>{f.name}</td>
                    <td>{f.crop}</td>
                    <td><span className={`status-badge ${f.statusClass}`}>{f.status}</span></td>
                    <td>{f.ndvi}</td>
                    <td>{f.area}</td>
                    <td>
                      <Link href="/advisory" style={{ color: "var(--brand-accent)", fontSize: 13, textDecoration: "none" }}>Advisory →</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add Plot Modal */}
      {showAddModal && (
        <div style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.5)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 100,
        }}>
          <div className="card" style={{ width: "100%", maxWidth: 440, padding: 24 }}>
            <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Register New Land Plot</h3>
            <form onSubmit={handleCreatePlot}>
              <div className="form-group">
                <label className="form-label">Field Name / Label</label>
                <input
                  className="form-input"
                  placeholder="e.g. East Ridge Field"
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Primary Crop</label>
                <select className="form-select" value={newCrop} onChange={(e) => setNewCrop(e.target.value)}>
                  <option>Wheat</option>
                  <option>Rice</option>
                  <option>Sugarcane</option>
                  <option>Mustard</option>
                  <option>Maize</option>
                </select>
              </div>
              <p style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 16 }}>
                Boundary will be auto-generated in Meerut district (28.98°N, 77.71°E) and synced to Land Plot API.
              </p>
              <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Plot
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
