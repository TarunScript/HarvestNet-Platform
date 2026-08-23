"use client";

import Link from "next/link";
import { useState, useEffect } from "react";

/**
 * Dashboard overview page — Screen 1 in the reference UI.
 * Hero banner + overview cards (Weather, Soil, Field Status, Alerts) + field list.
 */
export default function DashboardPage() {
  const [liveData, setLiveData] = useState<{
    soilPh?: number;
    organicCarbon?: number;
    ndvi?: number;
    canopyStress?: string;
    alertCount?: number;
  }>({});

  useEffect(() => {
    // 1. Fetch live advisory / soil / NDVI
    fetch("http://localhost:3000/api/v1/advisory/regenerative", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        latitude: 28.98,
        longitude: 77.71,
        current_crop_history: ["Rice"],
        language: "en",
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        setLiveData((prev) => ({
          ...prev,
          soilPh: data.soil_metrics?.ph_level ?? 6.5,
          organicCarbon: data.soil_metrics?.organic_carbon_percentage ?? 1.2,
          ndvi: data.remote_sensing?.sentinel2_ndvi_mean ?? 0.62,
          canopyStress: data.regenerative_plan?.canopy_stress ?? "Low",
        }));
      })
      .catch((err) => console.log("Dashboard live data fallback:", err));

    // 2. Fetch live alerts count
    fetch("http://localhost:3000/api/v1/alerts/regional?latitude=28.98&longitude=77.71")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setLiveData((prev) => ({ ...prev, alertCount: data.length }));
        }
      })
      .catch((err) => console.log("Alerts fallback:", err));
  }, []);
  return (
    <div className="page-content">
      {/* Hero Banner */}
      <div className="hero-banner fade-in">
        <h2>Data. Intelligence. Resilience.</h2>
        <p>
          Empowering farmers with real-time insights for better decisions and
          stronger harvests.
        </p>
        <Link href="/advisory" className="hero-cta">
          Explore Insights →
        </Link>
      </div>

      {/* Today's Overview */}
      <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, color: "var(--text-primary)" }}>
        Today&apos;s Overview
      </h3>

      <div className="overview-grid fade-in" style={{ animationDelay: "0.1s" }}>
        {/* Weather Card */}
        <div className="overview-card">
          <div className="overview-card-icon" style={{ background: "#dbeafe" }}>
            🌤️
          </div>
          <h4>Weather</h4>
          <div className="value">28°C</div>
          <div className="sub-text">Partly Cloudy</div>
          <div className="sub-text" style={{ fontSize: 11, color: "var(--text-muted)" }}>
            ↑ 2°C from yesterday
          </div>
          <Link href="/weather" className="detail-link" style={{ display: "block", marginTop: 8, fontSize: 12, color: "var(--brand-accent)", fontWeight: 500, textDecoration: "none" }}>
            View Details
          </Link>
        </div>

        {/* Soil Health Card */}
        <div className="overview-card">
          <div className="overview-card-icon" style={{ background: "#dcfce7" }}>
            🧪
          </div>
          <h4>Soil Health</h4>
          <div className="value" style={{ color: "var(--status-healthy)" }}>
            {liveData.soilPh ? (liveData.soilPh < 5.5 || liveData.soilPh > 8.0 ? "Attention" : "Good") : "Good"}
          </div>
          <div className="sub-text">
            pH {liveData.soilPh ?? 6.4} | Organic Carbon {liveData.organicCarbon ?? 0.82}%
          </div>
          <Link href="/soil-health" className="detail-link" style={{ display: "block", marginTop: 8, fontSize: 12, color: "var(--brand-accent)", fontWeight: 500, textDecoration: "none" }}>
            View Details
          </Link>
        </div>

        {/* Field Status Card */}
        <div className="overview-card">
          <div className="overview-card-icon" style={{ background: "#f0fdf4" }}>
            🌾
          </div>
          <h4>Field Status</h4>
          <div className="value" style={{ color: liveData.canopyStress === "High" ? "var(--status-at-risk)" : liveData.canopyStress === "Moderate" ? "var(--status-moderate)" : "var(--status-healthy)" }}>
            {liveData.canopyStress ?? "Healthy"}
          </div>
          <div className="sub-text">NDVI {liveData.ndvi ? liveData.ndvi.toFixed(2) : "0.62"}</div>
          <Link href="/field-overview" className="detail-link" style={{ display: "block", marginTop: 8, fontSize: 12, color: "var(--brand-accent)", fontWeight: 500, textDecoration: "none" }}>
            View Details
          </Link>
        </div>

        {/* Alerts Card */}
        <div className="overview-card">
          <div className="overview-card-icon" style={{ background: "#fef3c7" }}>
            🔔
          </div>
          <h4>Alerts</h4>
          <div className="value" style={{ color: "var(--status-moderate)" }}>
            {liveData.alertCount !== undefined ? `${liveData.alertCount} Active Alert${liveData.alertCount === 1 ? '' : 's'}` : "2 New Alerts"}
          </div>
          <div className="sub-text">Tap to view</div>
          <Link href="/alerts" className="detail-link" style={{ display: "block", marginTop: 8, fontSize: 12, color: "var(--brand-accent)", fontWeight: 500, textDecoration: "none" }}>
            View All
          </Link>
        </div>
      </div>

      {/* Field Status Table */}
      <div className="card fade-in" style={{ animationDelay: "0.2s" }}>
        <div className="card-header">
          <h3>Field Status</h3>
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
              <tr>
                <td><span style={{ width: 10, height: 10, borderRadius: "50%", background: "var(--status-healthy)", display: "inline-block" }} /></td>
                <td style={{ fontWeight: 600 }}>Field 1</td>
                <td>Wheat</td>
                <td><span className="status-badge healthy">Healthy</span></td>
                <td>0.62</td>
                <td>12.5 acres</td>
                <td><Link href="/field-overview" style={{ color: "var(--brand-accent)", fontSize: 13, textDecoration: "none" }}>View</Link></td>
              </tr>
              <tr>
                <td><span style={{ width: 10, height: 10, borderRadius: "50%", background: "var(--status-moderate)", display: "inline-block" }} /></td>
                <td style={{ fontWeight: 600 }}>Field 2</td>
                <td>Paddy</td>
                <td><span className="status-badge moderate">Moderate</span></td>
                <td>0.45</td>
                <td>8.3 acres</td>
                <td><Link href="/field-overview" style={{ color: "var(--brand-accent)", fontSize: 13, textDecoration: "none" }}>View</Link></td>
              </tr>
              <tr>
                <td><span style={{ width: 10, height: 10, borderRadius: "50%", background: "var(--status-at-risk)", display: "inline-block" }} /></td>
                <td style={{ fontWeight: 600 }}>Field 3</td>
                <td>Sugarcane</td>
                <td><span className="status-badge at-risk">At Risk</span></td>
                <td>0.28</td>
                <td>15.0 acres</td>
                <td><Link href="/field-overview" style={{ color: "var(--brand-accent)", fontSize: 13, textDecoration: "none" }}>View</Link></td>
              </tr>
            </tbody>
          </table>
          <div style={{ padding: "12px 16px", borderTop: "1px solid var(--border-color)" }}>
            <button className="btn btn-secondary" style={{ fontSize: 13 }}>+ Add New Field</button>
          </div>
        </div>
      </div>
    </div>
  );
}
