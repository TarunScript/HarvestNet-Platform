"use client";

/**
 * Alerts & Notifications page — Screen 8 in the reference UI.
 * Tabbed list: All, Alerts, Advisories, System.
 * Also includes Outbreak Alert detail (Screen 14, N2).
 */

import { useState, useEffect } from "react";

export default function AlertsPage() {
  const [activeTab, setActiveTab] = useState("All");
  const [selectedAlert, setSelectedAlert] = useState<any>(null);
  const [liveAlerts, setLiveAlerts] = useState<any[]>([]);

  const tabs = ["All", "Alerts", "Advisories", "System"];

  useEffect(() => {
    fetch("http://localhost:3000/api/v1/alerts/regional?latitude=28.98&longitude=77.71")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const mapped = data.map((alert: any) => ({
            type: "disease",
            icon: "🔴",
            title: `Regional Outbreak Alert: ${alert.severity}`,
            desc: `${alert.condition} (${alert.farmer_report_count} reported cases in geohash ${alert.geohash5km})`,
            time: "Just now",
            tab: "Alerts",
            isOutbreak: true,
            raw: alert,
          }));
          setLiveAlerts(mapped);
        }
      })
      .catch((err) => console.log("Failed to fetch live alerts:", err));
  }, []);

  const defaultAlerts = [
    { type: "disease", icon: "🦠", title: "Disease Alert", desc: "Yellow Rust detected in your region", time: "2 hours ago", tab: "Alerts" },
    { type: "weather", icon: "🌧️", title: "Weather Advisory", desc: "Heavy rainfall expected in 3 days", time: "5 hours ago", tab: "Advisories" },
    { type: "soil", icon: "⚠️", title: "Soil Alert", desc: "Low Zinc detected in your soil", time: "1 day ago", tab: "Alerts" },
    { type: "market", icon: "📊", title: "Market Update", desc: "Wheat prices increased by 2.3%", time: "1 day ago", tab: "System" },
  ];

  const alerts = [...liveAlerts, ...defaultAlerts];
  const filtered = activeTab === "All" ? alerts : alerts.filter((a) => a.tab === activeTab);

  return (
    <div className="page-content">
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 22, fontWeight: 700 }}>🔔 Alerts & Notifications</h2>
        <p style={{ fontSize: 14, color: "var(--text-secondary)", marginTop: 4 }}>
          Stay updated with important alerts
        </p>
      </div>

      {selectedAlert ? (
        /* Outbreak Alert Detail — Screen 14 */
        <div className="fade-in">
          <button className="btn btn-outline" style={{ marginBottom: 16 }} onClick={() => setSelectedAlert(null)}>
            ← Back to Alerts
          </button>
          <div className="card">
            <div className="card-header">
              <h3>🔴 Regional Outbreak Alert</h3>
              <span className="status-badge high">High</span>
            </div>
            <div className="card-body">
              <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 16 }}>
                Yellow Rust detected in your region
              </h2>

              <div className="outbreak-detail" style={{ marginBottom: 24 }}>
                <div className="outbreak-stat">
                  <div className="outbreak-stat-label">Alert Level</div>
                  <div className="outbreak-stat-value" style={{ color: "var(--status-high)" }}>● High</div>
                </div>
                <div className="outbreak-stat">
                  <div className="outbreak-stat-label">Affected Area</div>
                  <div className="outbreak-stat-value" style={{ fontSize: 16 }}>Meerut District, UP</div>
                </div>
                <div className="outbreak-stat">
                  <div className="outbreak-stat-label">Reported Cases</div>
                  <div className="outbreak-stat-value">23</div>
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Last 7 days</div>
                </div>
                <div className="outbreak-stat">
                  <div className="outbreak-stat-label">First Reported</div>
                  <div className="outbreak-stat-value" style={{ fontSize: 16 }}>2 days ago</div>
                </div>
              </div>

              <p style={{ fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.6, marginBottom: 16 }}>
                Stay safe and follow recommended actions.
              </p>

              <button className="btn btn-primary">View Advisory →</button>
            </div>
          </div>
        </div>
      ) : (
        <div className="card fade-in">
          {/* Tabs */}
          <div style={{ display: "flex", gap: 0, borderBottom: "1px solid var(--border-color)" }}>
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                style={{
                  padding: "12px 20px",
                  border: "none",
                  background: activeTab === tab ? "white" : "transparent",
                  borderBottom: activeTab === tab ? "2px solid var(--brand-primary)" : "2px solid transparent",
                  fontWeight: activeTab === tab ? 600 : 400,
                  color: activeTab === tab ? "var(--brand-primary)" : "var(--text-muted)",
                  cursor: "pointer",
                  fontSize: 14,
                }}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Alert List */}
          <div style={{ padding: 0 }}>
            {filtered.map((alert, i) => (
              <div
                key={i}
                className="alert-item"
                style={{ cursor: alert.isOutbreak ? "pointer" : "default" }}
                onClick={() => alert.isOutbreak && setSelectedAlert(alert)}
              >
                <div className={`alert-icon ${alert.type}`}>{alert.icon}</div>
                <div className="alert-content" style={{ flex: 1 }}>
                  <h4>{alert.title}</h4>
                  <p>{alert.desc}</p>
                </div>
                <span className="alert-time">{alert.time}</span>
              </div>
            ))}
          </div>

          <div style={{ padding: "12px 16px", borderTop: "1px solid var(--border-color)", textAlign: "center" }}>
            <a style={{ fontSize: 13, color: "var(--brand-accent)", cursor: "pointer", fontWeight: 500 }}>
              View All Notifications →
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
