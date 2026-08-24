"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Check,
  X,
  RotateCcw,
  RotateCw,
  Trash2,
  Square,
  MapPin,
  Edit2,
  Sparkles,
  Loader2,
} from "lucide-react";
import { formatArea, calculateAreaSqMeters } from "@/lib/geo-calc";
import {
  CROP_CATEGORY_GROUPS,
  getVarietiesForCrop,
} from "@/lib/crops";
import { useLanguage } from "@/hooks/useLanguage";
import FarmMascot from "../common/FarmMascot";

interface GoogleEarthFieldDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveField: (plotData: {
    label: string;
    crop: string;
    variety: string;
    areaAcres: string;
    soilType: string;
    boundary: any;
    locationName?: string;
  }) => Promise<void>;
  drawnPoints: [number, number][];
  onAddPoint: (point: [number, number]) => void;
  onUndoPoint: () => void;
  onRedoPoint?: () => void;
  onClearPoints: () => void;
  onQuickBox: () => void;
  initialFieldName?: string;
  initialCrop?: string;
  initialVariety?: string;
  initialLocationName?: string;
  isEditingExisting?: boolean;
  showMascotGuidance?: boolean;
}

export default function GoogleEarthFieldDrawer({
  isOpen,
  onClose,
  onSaveField,
  drawnPoints,
  onUndoPoint,
  onRedoPoint,
  onClearPoints,
  onQuickBox,
  initialFieldName = "North Field",
  initialCrop = "Wheat",
  initialVariety = "Unknown / Not specified",
  initialLocationName,
  isEditingExisting = false,
  showMascotGuidance = true,
}: GoogleEarthFieldDrawerProps) {
  const { t } = useLanguage();

  // Redo stack for points
  const [redoPointsStack, setRedoPointsStack] = useState<[number, number][]>([]);

  // Setup Form Modal State (after polygon is drawn and Done is clicked)
  const [showSetupModal, setShowSetupModal] = useState(false);
  const [fieldName, setFieldName] = useState(initialFieldName);
  const [crop, setCrop] = useState(initialCrop);
  const [variety, setVariety] = useState(initialVariety);
  const [customVariety, setCustomVariety] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setFieldName(initialFieldName || "North Field");
      setCrop(initialCrop || "Wheat");
      setVariety(initialVariety || "Unknown / Not specified");
      setCustomVariety("");
      setShowSetupModal(false);
      setRedoPointsStack([]);
    }
  }, [isOpen, initialFieldName, initialCrop, initialVariety]);

  // Live measurements
  const areaStats = formatArea(drawnPoints);

  const availableVarieties = useMemo(() => {
    return getVarietiesForCrop(crop);
  }, [crop]);

  // Handle local undo with redo stack tracking
  const handleUndo = () => {
    if (drawnPoints.length > 0) {
      const lastPoint = drawnPoints[drawnPoints.length - 1];
      setRedoPointsStack((prev) => [lastPoint, ...prev]);
      onUndoPoint();
    }
  };

  // Handle local redo
  const handleRedo = () => {
    if (redoPointsStack.length > 0) {
      const pointToRestore = redoPointsStack[0];
      setRedoPointsStack((prev) => prev.slice(1));
      if (onRedoPoint) {
        onRedoPoint();
      }
    }
  };

  // Handle Clear
  const handleClear = () => {
    setRedoPointsStack([]);
    onClearPoints();
  };

  // Handle Done Click -> Open Setup Form
  const handleDone = () => {
    if (drawnPoints.length < 3) return;
    setShowSetupModal(true);
  };

  // Handle Final Save from Setup Form
  const handleFinalSave = async () => {
    if (drawnPoints.length < 3) return;
    setIsSaving(true);

    const coords = drawnPoints.map((p) => [p[1], p[0]]);
    coords.push([drawnPoints[0][1], drawnPoints[0][0]]); // Close polygon ring

    const boundary = {
      type: "Polygon",
      coordinates: [coords],
    };

    const sqMeters = calculateAreaSqMeters(drawnPoints);
    const acres = (sqMeters / 4046.86).toFixed(2);

    const finalVariety =
      variety === "Other / Custom" && customVariety.trim()
        ? customVariety.trim()
        : variety;

    try {
      await onSaveField({
        label: fieldName.trim() || (isEditingExisting ? "Updated Field" : "North Field"),
        crop,
        variety: finalVariety,
        areaAcres: acres,
        soilType: "Loam",
        boundary,
        locationName: initialLocationName,
      });
      setShowSetupModal(false);
      onClose();
    } catch (err) {
      console.error("Error saving field boundary:", err);
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* ══════════════════════════════════════════════════════════
          LARGE MOBILE-FRIENDLY BOTTOM HORIZONTAL DRAWING TOOLBAR
          (44–52px Touch Targets, Clean, Minimal, Dark Icons)
          ══════════════════════════════════════════════════════════ */}
      <div className="drawing-bottom-toolbar-wrapper">
        {/* Floating Mascot Guidance Hint */}
        {showMascotGuidance && (
          <div className="drawing-mascot-hint-wrapper">
            <FarmMascot
              expression={drawnPoints.length >= 3 ? "happy" : "guiding"}
              size={36}
              speechText={
                drawnPoints.length === 0
                  ? t("mascot_tap_boundary")
                  : drawnPoints.length < 3
                  ? t("mascot_keep_going")
                  : t("mascot_finish_field")
              }
              speechPosition="right"
            />
          </div>
        )}

        <div className="drawing-bottom-toolbar">
          {/* Active Drawing Status / Point Count */}
          <div className="drawing-status-pill">
            <Edit2 size={16} className="drawing-status-icon" />
            <span className="drawing-status-text">
              {drawnPoints.length === 0
                ? "0 pts"
                : drawnPoints.length < 3
                ? `${drawnPoints.length} pts`
                : `${areaStats.acres}`}
            </span>
          </div>

          <div className="drawing-toolbar-divider" />

          {/* Large Obvious Actions: Draw / Auto Box */}
          <button
            type="button"
            className="drawing-action-btn"
            onClick={onQuickBox}
            title="Auto Box (Standard 5-acre boundary)"
          >
            <Square size={17} />
            <span className="btn-label">Box</span>
          </button>

          {/* Undo */}
          <button
            type="button"
            className="drawing-action-btn"
            onClick={handleUndo}
            disabled={drawnPoints.length === 0}
            title={t("back")}
          >
            <RotateCcw size={17} />
            <span className="btn-label">{t("back")}</span>
          </button>

          {/* Clear */}
          <button
            type="button"
            className="drawing-action-btn"
            onClick={handleClear}
            disabled={drawnPoints.length === 0}
            title={t("land_clear_boundary")}
          >
            <Trash2 size={17} />
            <span className="btn-label">{t("delete")}</span>
          </button>

          <div className="drawing-toolbar-divider" />

          {/* Done Button */}
          <button
            type="button"
            className={`drawing-done-btn ${
              drawnPoints.length >= 3 ? "is-ready" : "is-disabled"
            }`}
            onClick={handleDone}
            disabled={drawnPoints.length < 3}
          >
            <Check size={18} />
            <span>{t("done")}</span>
          </button>

          {/* Cancel Button */}
          <button
            type="button"
            className="drawing-cancel-btn"
            onClick={onClose}
            title={t("cancel")}
            aria-label={t("cancel")}
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════
          FIELD SETUP FORM MODAL (SECTION 5)
          ══════════════════════════════════════════════════════════ */}
      {showSetupModal && (
        <>
          <div
            className="manage-fields-backdrop"
            onClick={() => setShowSetupModal(false)}
          />
          <div className="manage-fields-modal setup-form-modal">
            <div className="manage-modal-header">
              <div className="manage-header-left">
                <FarmMascot expression="happy" size={24} />
                <h3 className="manage-modal-title">
                  {isEditingExisting ? t("land_save_field") : t("land_add_new")}
                </h3>
              </div>
              <button
                type="button"
                className="manage-close-btn"
                onClick={() => setShowSetupModal(false)}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>

            <div className="manage-modal-body">
              {/* Field Name */}
              <div className="manage-form-group">
                <label className="manage-form-label">{t("land_field_name")}</label>
                <input
                  type="text"
                  className="manage-form-input"
                  value={fieldName}
                  onChange={(e) => setFieldName(e.target.value)}
                  placeholder={t("land_field_name_placeholder")}
                  autoFocus
                />
              </div>

              {/* Crop */}
              <div className="manage-form-group">
                <label className="manage-form-label">{t("land_crop_type")}</label>
                <select
                  className="manage-form-select"
                  value={crop}
                  onChange={(e) => {
                    const selected = e.target.value;
                    setCrop(selected);
                    const vars = getVarietiesForCrop(selected);
                    setVariety(vars[0] || "Unknown / Not specified");
                  }}
                >
                  {CROP_CATEGORY_GROUPS.map((grp) => (
                    <optgroup key={grp.category} label={grp.category}>
                      {grp.crops.map((c) => {
                        const cropKey = `crop_${c.toLowerCase()}`;
                        const label = t(cropKey) || c;
                        return (
                          <option key={c} value={c}>
                            {label}
                          </option>
                        );
                      })}
                    </optgroup>
                  ))}
                </select>
              </div>

              {/* Crop Variety */}
              <div className="manage-form-group">
                <label className="manage-form-label">
                  {t("land_crop_variety")}
                </label>
                <select
                  className="manage-form-select"
                  value={variety}
                  onChange={(e) => setVariety(e.target.value)}
                >
                  {availableVarieties.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
                {variety === "Other / Custom" && (
                  <input
                    type="text"
                    className="manage-form-input mt-2"
                    placeholder="Enter custom variety name"
                    value={customVariety}
                    onChange={(e) => setCustomVariety(e.target.value)}
                    autoFocus
                  />
                )}
              </div>

              {/* Calculated Area */}
              <div className="manage-form-group">
                <label className="manage-form-label">{t("land_area")}</label>
                <div className="manage-location-readonly">
                  <span>{areaStats.acres} ({drawnPoints.length} vertices)</span>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="manage-edit-footer">
                <button
                  type="button"
                  className="manage-btn-cancel"
                  onClick={() => setShowSetupModal(false)}
                >
                  {t("cancel")}
                </button>
                <button
                  type="button"
                  className="manage-btn-save"
                  onClick={handleFinalSave}
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <>
                      <Loader2 size={16} className="animate-spin" /> {t("loading")}
                    </>
                  ) : (
                    t("save_field")
                  )}
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
