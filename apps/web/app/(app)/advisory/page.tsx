"use client";

import { useAdvisory } from "@/hooks/useAdvisory";
import { useLanguage } from "@/hooks/useLanguage";
import PageShell from "@/app/components/common/PageShell";
import { Sprout, Sparkles } from "lucide-react";

export default function AdvisoryPage() {
  const { t } = useLanguage();
  const {
    data: recommendation,
    loading,
    lat,
    lng,
    cropHistory,
    language,
    setLat,
    setLng,
    setCropHistory,
    setLanguage,
    fetchAdvisory,
  } = useAdvisory();

  const plan = recommendation?.regenerative_plan;

  return (
    <PageShell
      title="Regenerative AI Advisory"
      subtitle="Agronomic crop rotation recommendations & soil conservation rules."
    >
      <div className="advisory-human-layout">
        {/* 1. Rotation Parameters Section */}
        <section className="advisory-form-section">
          <h2 className="app-section-title">Field Rotation Parameters</h2>
          <p className="app-page-subtitle" style={{ marginBottom: 18 }}>
            Enter your field coordinates and previous crop history to compute optimal succession.
          </p>

          <div className="app-form-row-2">
            <div className="app-form-field">
              <label className="app-form-label">Latitude (°N)</label>
              <input
                className="app-form-input"
                value={lat}
                onChange={(e) => setLat(e.target.value)}
                placeholder="e.g. 28.98"
              />
            </div>
            <div className="app-form-field">
              <label className="app-form-label">Longitude (°E)</label>
              <input
                className="app-form-input"
                value={lng}
                onChange={(e) => setLng(e.target.value)}
                placeholder="e.g. 77.71"
              />
            </div>
          </div>

          <div className="app-form-field" style={{ marginTop: 16 }}>
            <label className="app-form-label">Previous Kharif / Rabi Crop</label>
            <select
              className="app-form-select"
              value={cropHistory}
              onChange={(e) => setCropHistory(e.target.value)}
            >
              <option value="Rice">Rice / Paddy (Kharif)</option>
              <option value="Wheat">Wheat (Rabi)</option>
              <option value="Sugarcane">Sugarcane (Perennial)</option>
              <option value="Cotton">Cotton</option>
              <option value="Maize">Maize / Corn</option>
              <option value="Millet">Pearl Millet (Bajra)</option>
              <option value="Chickpea">Chickpea / Gram (Legume)</option>
            </select>
          </div>

          <button
            type="button"
            className="app-btn-primary"
            style={{ marginTop: 20 }}
            onClick={() => fetchAdvisory(lat, lng, cropHistory, language)}
            disabled={loading}
          >
            <Sparkles size={14} />
            <span>{loading ? t("syncing") : "Generate Agronomic Advisory"}</span>
          </button>
        </section>

        <div className="advisory-section-divider" />

        {/* 2. Advisory Output (Insight-First) */}
        <section className="advisory-output-section">
          <h2 className="app-section-title">Prescribed Cropping Strategy</h2>

          {plan ? (
            <div className="advisory-result-card">
              <div className="advisory-crop-hero">
                <span className="micro-label">Recommended Succession Crop</span>
                <h3 className="advisory-crop-name">{plan.recommended_primary_crop}</h3>
                {plan.companion_intercrop && (
                  <p className="advisory-intercrop-line">Companion Intercrop: <strong>{plan.companion_intercrop}</strong></p>
                )}
              </div>

              <div className="advisory-strategy-grid">
                <div className="strategy-stat">
                  <span className="micro-label">Tillage Method</span>
                  <strong>{plan.tillage_practice || "Zero Tillage"}</strong>
                </div>
                <div className="strategy-stat">
                  <span className="micro-label">Primary Soil Amendment</span>
                  <strong>{plan.soil_amendments?.[0] || "FYM Compost"}</strong>
                </div>
              </div>

              {plan.fired_rules?.length > 0 && (
                <div className="advisory-rules-block">
                  <span className="micro-label">Agronomic Rules Triggered</span>
                  <ul className="rules-list">
                    {plan.fired_rules.map((rule, idx) => (
                      <li key={idx}>• {rule}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="app-empty-state">
              <h3 className="app-section-title">No Advisory Generated Yet</h3>
              <p className="app-page-subtitle">Configure your field parameters and click generate to receive tailored crop advice.</p>
            </div>
          )}
        </section>
      </div>
    </PageShell>
  );
}
