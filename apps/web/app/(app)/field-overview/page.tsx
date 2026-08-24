"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  ChevronRight,
  ArrowLeft,
  Edit3,
  Trash2,
  Star,
  Layers,
  Check,
} from "lucide-react";
import PageShell from "@/app/components/common/PageShell";
import FieldMiniMap from "@/app/components/map/FieldMiniMap";
import { usePlots } from "@/hooks/usePlots";
import { useLanguage } from "@/hooks/useLanguage";
import { PlotItem } from "@/lib/types";

type ManagePageStep = "list" | "field_detail" | "edit_properties";

const CROP_OPTIONS = [
  "Wheat",
  "Rice",
  "Maize",
  "Cotton",
  "Sugarcane",
  "Mustard",
  "Pulses",
  "Soybean",
  "Groundnut",
  "Vegetables",
  "Potatoes",
  "Tomatoes",
  "Onions",
  "Millet",
  "Barley",
  "Chickpea",
];

export default function ManageLandPage() {
  const router = useRouter();
  const { plots, updatePlot, deletePlot, setDefaultField } = usePlots();
  const { t } = useLanguage();

  const [step, setStep] = useState<ManagePageStep>("list");
  const [activePlot, setActivePlot] = useState<PlotItem | null>(null);

  // Edit Properties Form State
  const [editName, setEditName] = useState("");
  const [editCrop, setEditCrop] = useState("Wheat");
  const [editVariety, setEditVariety] = useState("");
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // ── Open Field Detail ──
  const handleSelectField = (plot: PlotItem) => {
    setActivePlot(plot);
    setEditName(plot.name);
    setEditCrop(plot.crop || "Wheat");
    setEditVariety(plot.variety || "Standard");
    setStep("field_detail");
  };

  // ── Save Edited Properties ──
  const handleSaveProperties = useCallback(() => {
    if (!activePlot) return;
    const trimmedName = editName.trim() || activePlot.name;
    const finalVariety = editVariety.trim() || "Standard";

    updatePlot(activePlot.id, {
      name: trimmedName,
      crop: editCrop,
      variety: finalVariety,
    });

    const updated: PlotItem = {
      ...activePlot,
      name: trimmedName,
      crop: editCrop,
      variety: finalVariety,
    };
    setActivePlot(updated);
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      setStep("field_detail");
    }, 400);
  }, [activePlot, editName, editCrop, editVariety, updatePlot]);

  // ── Delete Land ──
  const handleDeleteLand = useCallback(() => {
    if (!activePlot) return;
    deletePlot(activePlot.id);
    setShowDeleteConfirm(false);
    setActivePlot(null);
    setStep("list");
  }, [activePlot, deletePlot]);

  // ── Manage Boundary on Main Interactive Map ──
  const handleManageBoundary = (plotId: string) => {
    router.push(`/?editBoundaryId=${plotId}`);
  };

  // ── Add Land via Canonical Mascot Flow ──
  const handleAddNewLand = () => {
    router.push("/?addLand=true");
  };

  // ══════════════════════════════════════════════════════════════
  // VIEW 1: DEDICATED MANAGE LAND LIST (ONLY Name + Location)
  // ══════════════════════════════════════════════════════════════
  if (step === "list") {
    return (
      <PageShell
        title={t("land_manage_title")}
        subtitle="Registered farm parcels & boundary management."
      >
        <div className="manage-land-page-container">
          <div className="soil-lands-list">
            {plots.map((p) => {
              const loc = p.locationName || p.raw?.location_name || "Bengaluru, Karnataka";
              return (
                <div
                  key={p.id}
                  className="soil-land-row"
                  onClick={() => handleSelectField(p)}
                >
                  <div className="soil-land-info">
                    <strong className="soil-land-name">{p.name}</strong>
                    <span className="soil-land-location">{loc}</span>
                  </div>
                  <ChevronRight size={17} className="soil-land-chevron" />
                </div>
              );
            })}
          </div>

          {/* Divider & Single Clean Add Land Button */}
          <div style={{ marginTop: 24, paddingTop: 20, borderTop: "1px solid var(--border-hairline, #f0f1f3)" }}>
            <button
              type="button"
              className="app-btn-primary"
              onClick={handleAddNewLand}
            >
              <Plus size={16} />
              <span>{t("land_add_new")}</span>
            </button>
          </div>
        </div>
      </PageShell>
    );
  }

  // ══════════════════════════════════════════════════════════════
  // VIEW 2: EDIT PROPERTIES FORM
  // ══════════════════════════════════════════════════════════════
  if (step === "edit_properties" && activePlot) {
    return (
      <PageShell
        title={t("land_edit_field")}
        subtitle={activePlot.name}
        action={
          <button
            type="button"
            className="app-btn-secondary"
            onClick={() => setStep("field_detail")}
          >
            <ArrowLeft size={14} />
            <span>{t("cancel")}</span>
          </button>
        }
      >
        <div className="soil-order-box">
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <label style={{ fontSize: 13, fontWeight: 550, color: "#374151", display: "block", marginBottom: 6 }}>
                {t("land_field_name")}
              </label>
              <input
                type="text"
                className="app-input"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder={t("land_field_name_placeholder")}
              />
            </div>

            <div>
              <label style={{ fontSize: 13, fontWeight: 550, color: "#374151", display: "block", marginBottom: 6 }}>
                {t("land_crop_type")}
              </label>
              <select
                className="app-select"
                value={editCrop}
                onChange={(e) => setEditCrop(e.target.value)}
              >
                {CROP_OPTIONS.map((c) => (
                  <option key={c} value={c}>
                    {t(`crop_${c.toLowerCase()}`) || c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={{ fontSize: 13, fontWeight: 550, color: "#374151", display: "block", marginBottom: 6 }}>
                {t("land_crop_variety")}
              </label>
              <input
                type="text"
                className="app-input"
                value={editVariety}
                onChange={(e) => setEditVariety(e.target.value)}
                placeholder="e.g. HD-2967, PBW-343"
              />
            </div>

            <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
              <button
                type="button"
                className="app-btn-secondary"
                style={{ flex: 1 }}
                onClick={() => setStep("field_detail")}
              >
                {t("cancel")}
              </button>
              <button
                type="button"
                className="app-btn-primary"
                style={{ flex: 1 }}
                onClick={handleSaveProperties}
              >
                <Check size={15} />
                <span>{saveSuccess ? "Saved!" : t("land_save_field")}</span>
              </button>
            </div>
          </div>
        </div>
      </PageShell>
    );
  }

  // ══════════════════════════════════════════════════════════════
  // VIEW 3: FIELD DETAIL (Upper Interactive Map + Lower Properties)
  // ══════════════════════════════════════════════════════════════
  if (!activePlot) return null;

  const loc = activePlot.locationName || activePlot.raw?.location_name || "Bengaluru, Karnataka";

  return (
    <PageShell
      title={activePlot.name}
      subtitle={loc}
      action={
        <button
          type="button"
          className="app-btn-secondary"
          onClick={() => setStep("list")}
        >
          <ArrowLeft size={14} />
          <span>{t("back")}</span>
        </button>
      }
    >
      <div className="manage-detail-layout">
        {/* Upper Half: Real Interactive Map Preview */}
        <div className="soil-field-preview-card" style={{ height: 260 }}>
          <div className="soil-preview-badge-pill">Field Boundary</div>
          <FieldMiniMap
            boundary={activePlot.raw?.boundary}
            fieldName={activePlot.name}
            interactive={true}
          />
        </div>

        {/* Lower Half: Properties List */}
        <div className="soil-params-flat-list">
          <div className="soil-param-flat-row">
            <span className="soil-param-key">{t("land_crop_type")}</span>
            <strong className="soil-param-val">
              {t(`crop_${activePlot.crop.toLowerCase()}`) || activePlot.crop}
            </strong>
          </div>

          <div className="soil-param-flat-row">
            <span className="soil-param-key">{t("land_crop_variety")}</span>
            <strong className="soil-param-val">{activePlot.variety || "Standard"}</strong>
          </div>

          <div className="soil-param-flat-row">
            <span className="soil-param-key">{t("land_area")}</span>
            <strong className="soil-param-val">{activePlot.area}</strong>
          </div>

          <div className="soil-param-flat-row">
            <span className="soil-param-key">Primary Field</span>
            <div className="soil-param-val-group">
              {activePlot.isDefault ? (
                <span className="soil-param-badge optimal">Primary</span>
              ) : (
                <button
                  type="button"
                  style={{
                    background: "none",
                    border: "none",
                    color: "#2563eb",
                    fontSize: 13,
                    fontWeight: 550,
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 4,
                  }}
                  onClick={() => {
                    setDefaultField(activePlot.id);
                    setActivePlot({ ...activePlot, isDefault: true });
                  }}
                >
                  <Star size={13} />
                  <span>{t("land_set_primary")}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Actions Row */}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 16 }}>
          <button
            type="button"
            className="app-btn-primary"
            onClick={() => handleManageBoundary(activePlot.id)}
          >
            <Layers size={15} />
            <span>Manage Boundary</span>
          </button>

          <button
            type="button"
            className="app-btn-secondary"
            onClick={() => setStep("edit_properties")}
          >
            <Edit3 size={15} />
            <span>{t("land_edit_field")}</span>
          </button>

          <button
            type="button"
            className="app-btn-destructive"
            style={{ marginLeft: "auto" }}
            onClick={() => setShowDeleteConfirm(true)}
          >
            <Trash2 size={15} />
            <span>{t("land_delete_field")}</span>
          </button>
        </div>

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,0.5)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 999,
              padding: 16,
            }}
          >
            <div className="soil-order-box" style={{ maxWidth: 400, width: "100%" }}>
              <h3 style={{ fontSize: 17, fontWeight: 600, color: "#111827", margin: 0 }}>
                {t("land_confirm_delete")}
              </h3>
              <p style={{ fontSize: 13.5, color: "#6b7280", margin: "8px 0 20px 0" }}>
                {t("land_delete_prompt")}
              </p>
              <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                <button
                  type="button"
                  className="app-btn-secondary"
                  onClick={() => setShowDeleteConfirm(false)}
                >
                  {t("cancel")}
                </button>
                <button
                  type="button"
                  className="app-btn-destructive"
                  onClick={handleDeleteLand}
                >
                  {t("land_delete_field")}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </PageShell>
  );
}
