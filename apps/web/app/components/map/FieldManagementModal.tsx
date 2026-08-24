"use client";

import { useState, useCallback, useRef, useEffect, useMemo } from "react";
import {
  Search,
  MapPin,
  Navigation,
  X,
  ChevronRight,
  ChevronLeft,
  Plus,
  Loader2,
  Check,
  Edit3,
  Trash2,
  Map,
  Layers,
  Sparkles,
  SlidersHorizontal,
  Star,
} from "lucide-react";
import { PlotItem } from "@/lib/types";
import { searchLocationOSM, GeocodingResult } from "@/lib/geocoding";
import FieldMiniMap from "./FieldMiniMap";
import {
  CROP_DATABASE,
  CROP_CATEGORY_GROUPS,
  getVarietiesForCrop,
  getCropVisualType,
} from "@/lib/crops";
import { useLanguage } from "@/hooks/useLanguage";
import FarmMascot from "../common/FarmMascot";

interface FieldManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  plots: PlotItem[];
  selectedPlot: PlotItem | null;
  onSelectPlot: (plotId: string) => void;
  onUpdatePlot: (plotId: string, updates: Partial<PlotItem>) => void;
  onDeletePlot: (plotId: string) => void;
  onFlyToLocation: (lat: number, lng: number) => void;
  onStartAddLand: (lat?: number, lng?: number, locationName?: string) => void;
  onEditBoundary: (plot: PlotItem) => void;
  onSetDefaultField?: (plotId: string) => void;
  initialStep?: ManagementStep;
}

type ManagementStep =
  | "fields_list"
  | "field_detail"
  | "edit_properties"
  | "add_land_search";

export default function FieldManagementModal({
  isOpen,
  onClose,
  plots,
  selectedPlot,
  onSelectPlot,
  onUpdatePlot,
  onDeletePlot,
  onFlyToLocation,
  onStartAddLand,
  onEditBoundary,
  onSetDefaultField,
  initialStep,
}: FieldManagementModalProps) {
  const { t } = useLanguage();
  const [step, setStep] = useState<ManagementStep>(initialStep || "fields_list");
  const [activePlot, setActivePlot] = useState<PlotItem | null>(null);

  // Search state for Add Land
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<GeocodingResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [gpsStatus, setGpsStatus] = useState<"idle" | "loading" | "denied" | "unavailable">("idle");

  // Edit Properties Form State
  const [editName, setEditName] = useState("");
  const [editCrop, setEditCrop] = useState("Wheat");
  const [editVariety, setEditVariety] = useState("Unknown / Not specified");
  const [customVariety, setCustomVariety] = useState("");
  const [editArea, setEditArea] = useState("");
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Delete Confirmation Modal State
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (isOpen) {
      setStep(initialStep || "fields_list");
      setSaveSuccess(false);
      setShowDeleteConfirm(false);
      setSearchQuery("");
      setSearchResults([]);
    }
  }, [isOpen, initialStep]);

  useEffect(() => {
    if (step === "add_land_search") {
      setTimeout(() => searchInputRef.current?.focus(), 150);
    }
  }, [step]);

  // Keep activePlot in sync with canonical plots array.
  // After boundary editing saves, the plots array updates but the local
  // activePlot snapshot would be stale. This ensures field detail always
  // reflects the latest canonical data.
  useEffect(() => {
    if (activePlot) {
      const canonical = plots.find((p) => p.id === activePlot.id);
      if (canonical && canonical !== activePlot) {
        setActivePlot(canonical);
      }
    }
  }, [plots, activePlot]);

  // Handle Search Input Debounce
  const handleSearchChange = useCallback((q: string) => {
    setSearchQuery(q);
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (q.trim().length < 2) {
      setSearchResults([]);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setIsSearching(true);
      const res = await searchLocationOSM(q);
      setSearchResults(res);
      setIsSearching(false);
    }, 300);
  }, []);

  // Handle selecting a search location
  const handleSelectLocation = useCallback(
    (item: GeocodingResult) => {
      onFlyToLocation(item.lat, item.lng);
      onClose();
      onStartAddLand(item.lat, item.lng, item.name || item.display_name);
    },
    [onFlyToLocation, onClose, onStartAddLand]
  );

  // Handle GPS location
  const handleUseGPS = useCallback(() => {
    if (!navigator.geolocation) {
      setGpsStatus("unavailable");
      return;
    }
    setGpsStatus("loading");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsStatus("idle");
        const { latitude, longitude } = pos.coords;
        onFlyToLocation(latitude, longitude);
        onClose();
        onStartAddLand(latitude, longitude, "Current Location");
      },
      () => {
        setGpsStatus("denied");
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }, [onFlyToLocation, onClose, onStartAddLand]);

  // Open Field Detail Card
  const handleOpenDetail = useCallback(
    (plot: PlotItem) => {
      setActivePlot(plot);
      setEditName(plot.name);
      setEditCrop(plot.crop || "Wheat");
      setEditVariety(plot.variety || "Unknown / Not specified");
      setCustomVariety("");
      setEditArea(plot.area);
      setStep("field_detail");
      onSelectPlot(plot.id);
    },
    [onSelectPlot]
  );

  // Open Edit Properties
  const handleOpenEditProperties = useCallback(() => {
    if (!activePlot) return;
    setEditName(activePlot.name);
    setEditCrop(activePlot.crop || "Wheat");
    setEditVariety(activePlot.variety || "Unknown / Not specified");
    setCustomVariety("");
    setEditArea(activePlot.area);
    setStep("edit_properties");
  }, [activePlot]);

  // Save Properties
  const handleSaveProperties = useCallback(() => {
    if (!activePlot) return;
    const finalVariety =
      editVariety === "Other / Custom" && customVariety.trim()
        ? customVariety.trim()
        : editVariety;

    onUpdatePlot(activePlot.id, {
      name: editName.trim() || activePlot.name,
      crop: editCrop,
      variety: finalVariety,
    });

    const updated: PlotItem = {
      ...activePlot,
      name: editName.trim() || activePlot.name,
      crop: editCrop,
      variety: finalVariety,
    };
    setActivePlot(updated);
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      setStep("field_detail");
    }, 400);
  }, [activePlot, editName, editCrop, editVariety, customVariety, onUpdatePlot]);

  // Confirm Delete
  const handleConfirmDelete = useCallback(() => {
    if (!activePlot) return;
    onDeletePlot(activePlot.id);
    setShowDeleteConfirm(false);
    setActivePlot(null);
    setStep("fields_list");
  }, [activePlot, onDeletePlot]);

  // Available varieties for current editCrop
  const availableVarieties = useMemo(() => {
    return getVarietiesForCrop(editCrop);
  }, [editCrop]);

  // Render Polygon Boundary SVG Preview
  const renderPolygonPreview = (plot: PlotItem) => {
    const coords = plot.raw?.boundary?.coordinates?.[0];
    if (!coords || coords.length < 3) {
      return (
        <div className="polygon-preview-fallback">
          <Map size={36} className="text-gray-400" />
          <span className="text-xs text-gray-500 mt-1">No boundary coordinates</span>
        </div>
      );
    }

    // Calculate bounding box [lng, lat]
    let minLng = Infinity,
      maxLng = -Infinity,
      minLat = Infinity,
      maxLat = -Infinity;

    coords.forEach(([lng, lat]) => {
      if (lng < minLng) minLng = lng;
      if (lng > maxLng) maxLng = lng;
      if (lat < minLat) minLat = lat;
      if (lat > maxLat) maxLat = lat;
    });

    const lngSpan = maxLng - minLng || 0.001;
    const latSpan = maxLat - minLat || 0.001;

    // SVG coordinate space: 240 x 140 with 24px padding
    const width = 240;
    const height = 140;
    const padding = 24;
    const drawW = width - padding * 2;
    const drawH = height - padding * 2;

    const points = coords
      .map(([lng, lat]) => {
        const x = padding + ((lng - minLng) / lngSpan) * drawW;
        // Invert Y because SVG y=0 is top, but latitude maxLat is top
        const y = padding + (1 - (lat - minLat) / latSpan) * drawH;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");

    return (
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="field-polygon-svg"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <pattern
            id="earthGrid"
            width="16"
            height="16"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 16 0 L 0 0 0 16"
              fill="none"
              stroke="rgba(255,255,255,0.06)"
              strokeWidth="1"
            />
          </pattern>
          <linearGradient id="polyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#16a34a" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#15803d" stopOpacity="0.25" />
          </linearGradient>
        </defs>

        {/* Satellite Background Backdrop */}
        <rect width={width} height={height} fill="#1e293b" rx="12" />
        <rect width={width} height={height} fill="url(#earthGrid)" rx="12" />

        {/* Polygon Fill & Outline */}
        <polygon
          points={points}
          fill="url(#polyGrad)"
          stroke="#4ade80"
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
        />

        {/* Vertex Dots */}
        {coords.slice(0, -1).map(([lng, lat], i) => {
          const cx = padding + ((lng - minLng) / lngSpan) * drawW;
          const cy = padding + (1 - (lat - minLat) / latSpan) * drawH;
          return (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r="3.5"
              fill="#ffffff"
              stroke="#15803d"
              strokeWidth="1.5"
            />
          );
        })}
      </svg>
    );
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="manage-fields-backdrop" onClick={onClose} />
      <div className="manage-fields-modal">
        {/* Grab Handle for Bottom Sheet */}
        <div className="manage-sheet-grab-bar" onClick={onClose}>
          <div className="manage-sheet-pill" />
        </div>

        {/* ══════════════════════════════════════════════════════════
            STEP 1: MANAGE LAND MAIN VIEW (MINIMAL NAME + LOCATION ONLY)
            ══════════════════════════════════════════════════════════ */}
        {step === "fields_list" && (
          <div className="manage-step-container">
            <div className="manage-modal-header">
              <div className="manage-header-left">
                <Layers size={18} className="manage-title-icon-mono" />
                <h3 className="manage-modal-title">{t("land_manage_title")}</h3>
              </div>
              <button
                type="button"
                className="manage-close-btn"
                onClick={onClose}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>

            <div className="manage-modal-body">
              <div className="soil-lands-list">
                {plots.length === 0 ? (
                  <div className="manage-empty-state">
                    <Map size={32} className="manage-empty-icon" />
                    <span>No fields mapped yet</span>
                    <span className="manage-empty-sub">
                      Add your first land plot to track crops and soil health
                    </span>
                  </div>
                ) : (
                  plots.map((plot) => {
                    const loc = plot.locationName || plot.raw?.location_name || "Bengaluru, Karnataka";
                    return (
                      <div
                        key={plot.id}
                        className="soil-land-row"
                        onClick={() => {
                          onSelectPlot(plot.id);
                          onClose();
                          if (plot.raw?.boundary?.coordinates?.[0]?.[0]) {
                            const c = plot.raw.boundary.coordinates[0];
                            onFlyToLocation(c[0][1], c[0][0]);
                          }
                        }}
                        title={`Select ${plot.name} and fly map`}
                      >
                        <div className="soil-land-info">
                          <strong className="soil-land-name">{plot.name}</strong>
                          <span className="soil-land-location">{loc}</span>
                        </div>
                        <ChevronRight size={17} className="soil-land-chevron" />
                      </div>
                    );
                  })
                )}
              </div>

              {/* Clean Divider & Add Land */}
              <div style={{ marginTop: 18, paddingTop: 16, borderTop: "1px solid var(--border-hairline, #f0f1f3)" }}>
                <button
                  type="button"
                  className="app-btn-primary"
                  style={{ width: "100%", justifyContent: "center" }}
                  onClick={() => setStep("add_land_search")}
                >
                  <Plus size={16} />
                  <span>{t("land_add_new")}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════
            STEP 2: DEDICATED FIELD DETAIL CARD (WITH MAP PREVIEW)
            ══════════════════════════════════════════════════════════ */}
        {step === "field_detail" && activePlot && (
          <div className="manage-step-container">
            <div className="manage-modal-header">
              <div className="manage-header-left">
                <button
                  type="button"
                  className="manage-back-btn"
                  onClick={() => setStep("fields_list")}
                  aria-label="Back to fields"
                >
                  <ChevronLeft size={20} />
                </button>
                <h3 className="manage-modal-title">{activePlot.name}</h3>
                {activePlot.isDefault && (
                  <span className="manage-default-badge">{t("land_primary_field")}</span>
                )}
              </div>
              <button
                type="button"
                className="manage-close-btn"
                onClick={onClose}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>

            <div className="manage-modal-body">
              {/* Upper Half: Real Satellite Map Preview with Field Boundary */}
              <div className="field-preview-card">
                <div className="field-preview-badge">{t("map_live_satellite")}</div>
                <FieldMiniMap
                  boundary={activePlot.raw?.boundary}
                  fieldName={activePlot.name}
                />
                <button
                  type="button"
                  className="field-preview-edit-btn"
                  onClick={() => {
                    onClose();
                    onEditBoundary(activePlot);
                  }}
                  title="Manage Boundary on Interactive Map"
                >
                  <Layers size={14} />
                  <span>Manage Boundary</span>
                </button>
              </div>

              {/* Lower Half: Properties & Details */}
              <div className="field-detail-properties">
                <div className="field-detail-item">
                  <span className="field-detail-label">{t("land_crop_type")}</span>
                  <span className="field-detail-value">
                    {t(`crop_${activePlot.crop.toLowerCase()}`) || activePlot.crop}
                  </span>
                </div>
                <div className="field-detail-item">
                  <span className="field-detail-label">{t("land_crop_variety")}</span>
                  <span className="field-detail-value">
                    {activePlot.variety || "Standard"}
                  </span>
                </div>
                <div className="field-detail-item">
                  <span className="field-detail-label">{t("land_area")}</span>
                  <span className="field-detail-value">{activePlot.area}</span>
                </div>
                <div className="field-detail-item">
                  <span className="field-detail-label">{t("map_default_field")}</span>
                  <span className={`field-detail-status ${activePlot.statusClass}`}>
                    {activePlot.status}
                  </span>
                </div>
              </div>

              {/* Quick Fly & Default Field Controls */}
              <div className="field-detail-sub-actions">
                <button
                  type="button"
                  className="field-view-map-btn"
                  onClick={() => {
                    onSelectPlot(activePlot.id);
                    onClose();
                    if (activePlot.raw?.boundary?.coordinates?.[0]?.[0]) {
                      const c = activePlot.raw.boundary.coordinates[0];
                      onFlyToLocation(c[0][1], c[0][0]);
                    }
                  }}
                >
                  <MapPin size={15} />
                  <span>{t("map_go_to_my_field")}</span>
                </button>

                {onSetDefaultField && !activePlot.isDefault && (
                  <button
                    type="button"
                    className="field-set-default-btn"
                    onClick={() => {
                      onSetDefaultField(activePlot.id);
                      setActivePlot({ ...activePlot, isDefault: true });
                    }}
                  >
                    <Star size={14} />
                    <span>{t("land_set_primary")}</span>
                  </button>
                )}
              </div>

              {/* Actions: Manage Boundary, Edit Properties & Delete Land */}
              <div className="field-detail-actions">
                <button
                  type="button"
                  className="field-edit-props-btn"
                  style={{ background: "#111827", color: "#ffffff", borderColor: "#111827" }}
                  onClick={() => {
                    onClose();
                    onEditBoundary(activePlot);
                  }}
                >
                  <Layers size={15} />
                  <span>Manage Boundary</span>
                </button>

                <button
                  type="button"
                  className="field-edit-props-btn"
                  onClick={handleOpenEditProperties}
                >
                  <Edit3 size={15} />
                  <span>{t("land_edit_field")}</span>
                </button>

                <button
                  type="button"
                  className="field-delete-btn"
                  onClick={() => setShowDeleteConfirm(true)}
                >
                  <Trash2 size={15} />
                  <span>{t("land_delete_field")}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════
            STEP 3: EDIT FIELD PROPERTIES
            ══════════════════════════════════════════════════════════ */}
        {step === "edit_properties" && activePlot && (
          <div className="manage-step-container">
            <div className="manage-modal-header">
              <div className="manage-header-left">
                <button
                  type="button"
                  className="manage-back-btn"
                  onClick={() => setStep("field_detail")}
                  aria-label="Back"
                >
                  <ChevronLeft size={20} />
                </button>
                <h3 className="manage-modal-title">{t("land_edit_field")}</h3>
              </div>
              <button
                type="button"
                className="manage-close-btn"
                onClick={onClose}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>

            <div className="manage-modal-body">
              <div className="manage-form-group">
                <label className="manage-form-label">{t("land_field_name")}</label>
                <input
                  type="text"
                  className="manage-form-input"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder={t("land_field_name_placeholder")}
                />
              </div>

              <div className="manage-form-group">
                <label className="manage-form-label">{t("land_crop_type")}</label>
                <select
                  className="manage-form-select"
                  value={editCrop}
                  onChange={(e) => {
                    setEditCrop(e.target.value);
                    const vars = getVarietiesForCrop(e.target.value);
                    setEditVariety(vars[0] || "Unknown / Not specified");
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

              <div className="manage-form-group">
                <label className="manage-form-label">{t("land_crop_variety")}</label>
                <select
                  className="manage-form-select"
                  value={editVariety}
                  onChange={(e) => setEditVariety(e.target.value)}
                >
                  {availableVarieties.map((v) => (
                    <option key={v} value={v}>
                      {v}
                    </option>
                  ))}
                </select>
                {editVariety === "Other / Custom" && (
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

              <div className="manage-form-group">
                <label className="manage-form-label">{t("land_area")}</label>
                <div className="manage-location-readonly">
                  <span>{editArea}</span>
                </div>
              </div>

              <div className="manage-edit-footer">
                <button
                  type="button"
                  className="manage-btn-cancel"
                  onClick={() => setStep("field_detail")}
                >
                  {t("cancel")}
                </button>
                <button
                  type="button"
                  className={`manage-btn-save ${saveSuccess ? "saved" : ""}`}
                  onClick={handleSaveProperties}
                >
                  {saveSuccess ? (
                    <>
                      <Check size={16} /> {t("common_saved")}
                    </>
                  ) : (
                    t("save")
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════════
            STEP 4: ADD LAND → CENTERED LOCATION SEARCH
            ══════════════════════════════════════════════════════════ */}
        {step === "add_land_search" && (
          <div className="manage-step-container">
            <div className="manage-modal-header">
              <div className="manage-header-left">
                <button
                  type="button"
                  className="manage-back-btn"
                  onClick={() => setStep("fields_list")}
                  aria-label="Back"
                >
                  <ChevronLeft size={20} />
                </button>
                <h3 className="manage-modal-title">{t("land_add_new")}</h3>
              </div>
              <button
                type="button"
                className="manage-close-btn"
                onClick={onClose}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>

            <div className="manage-modal-body centered-search-view">
              <div className="search-mascot-guidance">
                <FarmMascot
                  expression="guiding"
                  size={42}
                  speechText={t("mascot_loc_search")}
                  speechPosition="right"
                />
              </div>

              {/* Centered Search Location Bar */}
              <div className="manage-search-box centered">
                <Search size={18} className="manage-search-icon" />
                <input
                  ref={searchInputRef}
                  type="text"
                  className="manage-search-input centered"
                  placeholder={t("search_area_placeholder")}
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  autoComplete="off"
                />
                {isSearching && (
                  <Loader2 size={16} className="manage-search-spinner" />
                )}
                {searchQuery.length > 0 && !isSearching && (
                  <button
                    type="button"
                    className="manage-search-clear"
                    onClick={() => {
                      setSearchQuery("");
                      setSearchResults([]);
                    }}
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              {/* Real Geocoding Search Results */}
              {searchResults.length > 0 && (
                <div className="manage-search-results">
                  {searchResults.map((item) => (
                    <button
                      key={`${item.place_id}-${item.lat}`}
                      type="button"
                      className="manage-search-result-item"
                      onClick={() => handleSelectLocation(item)}
                    >
                      <MapPin size={16} className="manage-pin-icon" />
                      <div className="manage-result-text">
                        <span className="manage-result-title">{item.name}</span>
                        <span className="manage-result-desc">
                          {item.display_name}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {/* Use My Current Location Directly Below */}
              <button
                type="button"
                className="manage-gps-btn centered"
                onClick={handleUseGPS}
                disabled={gpsStatus === "loading"}
              >
                {gpsStatus === "loading" ? (
                  <Loader2
                    size={16}
                    className="manage-search-spinner-inline"
                  />
                ) : (
                  <Navigation size={16} className="manage-gps-icon" />
                )}
                <span>
                  {gpsStatus === "loading"
                    ? t("loading")
                    : t("use_current_location")}
                </span>
              </button>

              {gpsStatus === "denied" && (
                <p className="manage-error-text centered">
                  Location permission denied. Please allow location access or search your city above.
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ══════════════════════════════════════════════════════════
          DELETE CONFIRMATION MODAL DIALOG (SECTION 14)
          ══════════════════════════════════════════════════════════ */}
      {showDeleteConfirm && activePlot && (
        <div className="delete-confirm-backdrop">
          <div className="delete-confirm-dialog">
            <h4 className="delete-confirm-title">{t("land_confirm_delete")}</h4>
            <p className="delete-confirm-desc">
              {t("land_delete_prompt")}
            </p>
            <div className="delete-confirm-actions">
              <button
                type="button"
                className="delete-cancel-btn"
                onClick={() => setShowDeleteConfirm(false)}
              >
                {t("cancel")}
              </button>
              <button
                type="button"
                className="delete-commit-btn"
                onClick={handleConfirmDelete}
              >
                {t("delete")}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
