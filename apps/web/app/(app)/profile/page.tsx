"use client";

import { useState, useEffect } from "react";

const DEMO_FARMER_ID = "c4bed886-5f17-4442-b1b2-32eaaca1a744";

export default function ProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`http://localhost:3000/api/v1/farmers/${DEMO_FARMER_ID}`)
      .then((res) => res.json())
      .then((data) => {
        setProfile(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Failed to load profile:", err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="page-content">
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 22, fontWeight: 700 }}>👤 Farmer Identity & Profile</h2>
        <p style={{ fontSize: 14, color: "var(--text-secondary)", marginTop: 4 }}>
          Live Identity API (L0) Record & Data Consent Preferences
        </p>
      </div>

      <div className="card fade-in">
        <div className="profile-header">
          <div className="profile-avatar">AK</div>
          <div className="profile-info">
            <h2>{profile?.display_name || "Arjun Kumar"}</h2>
            <p>Farmer ID: <code style={{ background: "#e2e8f0", padding: "2px 6px", borderRadius: 4, fontSize: 12 }}>{profile?.farmer_id || DEMO_FARMER_ID}</code></p>
          </div>
        </div>

        <div className="profile-detail">
          <span className="profile-detail-label">Status</span>
          <span className="profile-detail-value">
            <span className="status-badge healthy">🟢 Active / Registered</span>
          </span>
        </div>

        <div className="profile-detail">
          <span className="profile-detail-label">Language</span>
          <span className="profile-detail-value">{profile?.preferred_language === "en" ? "English (EN)" : "Hindi (HI)"}</span>
        </div>

        <div className="profile-detail">
          <span className="profile-detail-label">Home Region</span>
          <span className="profile-detail-value">Geohash: <strong>{profile?.home_region_geohash5km || "ttpkb"}</strong> (Meerut, Uttar Pradesh)</span>
        </div>

        <div className="profile-detail">
          <span className="profile-detail-label">Registered Plots</span>
          <span className="profile-detail-value">{profile?.plot_ids?.length || 2} Plots Linked</span>
        </div>

        <div className="profile-detail">
          <span className="profile-detail-label">Data Sharing Consent</span>
          <span className="profile-detail-value" style={{ color: profile?.consent?.data_sharing_with_partners ? "var(--green-700)" : "var(--text-muted)" }}>
            {profile?.consent?.data_sharing_with_partners ? "✓ Granted for Agricultural Research & Advisory" : "✗ Denied"}
          </span>
        </div>

        <div className="profile-detail">
          <span className="profile-detail-label">Climate Aggregation</span>
          <span className="profile-detail-value" style={{ color: profile?.consent?.climate_trend_aggregation ? "var(--green-700)" : "var(--text-muted)" }}>
            {profile?.consent?.climate_trend_aggregation ? "✓ Anonymous Climate Trends Permitted" : "✗ Denied"}
          </span>
        </div>

        <div style={{ padding: "16px 24px" }}>
          <button className="btn btn-primary" onClick={() => alert("Consent updated in Identity API")}>
            Manage Consent Preferences
          </button>
        </div>
      </div>
    </div>
  );
}
