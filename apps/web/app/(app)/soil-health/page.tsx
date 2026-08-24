"use client";

import { useState, useEffect, useRef } from "react";
import { usePlots } from "@/hooks/usePlots";
import { useLanguage } from "@/hooks/useLanguage";
import PageShell from "@/app/components/common/PageShell";
import FieldMiniMap from "@/app/components/map/FieldMiniMap";
import FarmMascot from "@/app/components/common/FarmMascot";
import {
  ChevronRight,
  ArrowLeft,
  FlaskConical,
  Check,
  Upload,
  Camera,
  Sparkles,
  Package,
  MapPin,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  RotateCcw,
} from "lucide-react";

type DIYStep =
  | "overview"
  | "order_kit"
  | "order_confirmed"
  | "upload_photo"
  | "analyzing"
  | "analyzed_result";

type KitOrderStatus = "none" | "ordered" | "ready";

interface CustomSoilMetrics {
  ph: number;
  nitrogen: string;
  nitrogenStatus: "optimal" | "moderate" | "high";
  phosphorus: string;
  phosphorusStatus: "optimal" | "moderate" | "high";
  potassium: string;
  potassiumStatus: "optimal" | "moderate" | "high";
  moisture: string;
  organicMatter: string;
  temperature: string;
  isUpdated?: boolean;
  testTimestamp?: string;
}

export default function SoilHealthPage() {
  const { t, formatNumber } = useLanguage();
  const { plots, updatePlot } = usePlots();

  // Selected Field State: null means we are on the initial "LIST OF LANDS" view
  const [selectedPlotId, setSelectedPlotId] = useState<string | null>(null);
  const selectedPlot = plots.find((p) => p.id === selectedPlotId) || null;

  // Target Plot for soil test update (can be chosen during analysis)
  const [targetPlotId, setTargetPlotId] = useState<string | null>(null);

  // DIY Kit & Analysis Workflow State
  const [diyStep, setDiyStep] = useState<DIYStep>("overview");
  const [orderStatus, setOrderStatus] = useState<KitOrderStatus>("none");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [testPhotoUrl, setTestPhotoUrl] = useState<string | null>(null);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  const [isSuccessPillVisible, setIsSuccessPillVisible] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  // Field-specific Soil Metrics Store (stored in localStorage per fieldId for canonical persistence)
  const [fieldMetrics, setFieldMetrics] = useState<Record<string, CustomSoilMetrics>>({
    "plot-001": {
      ph: 6.7,
      nitrogen: "Good",
      nitrogenStatus: "optimal",
      phosphorus: "Moderate",
      phosphorusStatus: "moderate",
      potassium: "High",
      potassiumStatus: "high",
      moisture: "42%",
      organicMatter: "0.85%",
      temperature: "24°C",
    },
    "plot-002": {
      ph: 6.4,
      nitrogen: "Moderate",
      nitrogenStatus: "moderate",
      phosphorus: "Optimal",
      phosphorusStatus: "optimal",
      potassium: "Good",
      potassiumStatus: "optimal",
      moisture: "38%",
      organicMatter: "0.72%",
      temperature: "26°C",
    },
    "plot-003": {
      ph: 7.2,
      nitrogen: "High",
      nitrogenStatus: "high",
      phosphorus: "Moderate",
      phosphorusStatus: "moderate",
      potassium: "Moderate",
      potassiumStatus: "moderate",
      moisture: "45%",
      organicMatter: "0.95%",
      temperature: "25°C",
    },
  });

  // Load persistent global DIY kit order status & field metrics
  useEffect(() => {
    try {
      // 1. Global farmer kit order status
      const savedGlobalOrder = localStorage.getItem("harvestnet_global_diy_order") as KitOrderStatus;
      if (savedGlobalOrder) {
        setOrderStatus(savedGlobalOrder);
      } else {
        // Check fallback from any individual plot
        let foundStatus: KitOrderStatus = "none";
        for (const p of plots) {
          const plotOrder = localStorage.getItem(`harvestnet_diy_order_${p.id}`) as KitOrderStatus;
          if (plotOrder && plotOrder !== "none") {
            foundStatus = plotOrder;
            break;
          }
        }
        setOrderStatus(foundStatus);
      }

      // 2. Field-specific metrics for all plots
      plots.forEach((p) => {
        const savedMetrics = localStorage.getItem(`harvestnet_soil_metrics_${p.id}`);
        if (savedMetrics) {
          try {
            const parsed = JSON.parse(savedMetrics);
            setFieldMetrics((prev) => ({ ...prev, [p.id]: parsed }));
          } catch (e) {}
        }
      });
    } catch (e) {
      console.warn("Error loading soil storage:", e);
    }
  }, [plots]);

  // Set default address when plot is selected
  useEffect(() => {
    const target = selectedPlot || plots[0];
    if (target) {
      const loc =
        target.locationName ||
        target.raw?.location_name ||
        "Bengaluru, Karnataka";
      setDeliveryAddress(`Village Farmstead, Sector 4, ${loc}`);
    } else {
      setDeliveryAddress("Village Farmstead, Sector 4, Bengaluru, Karnataka");
    }
  }, [selectedPlot, plots]);

  // Current field's active metrics
  const activeMetrics: CustomSoilMetrics =
    (selectedPlotId && fieldMetrics[selectedPlotId]) || {
      ph: 6.6,
      nitrogen: "Good",
      nitrogenStatus: "optimal",
      phosphorus: "Moderate",
      phosphorusStatus: "moderate",
      potassium: "High",
      potassiumStatus: "high",
      moisture: "40%",
      organicMatter: "0.80%",
      temperature: "24°C",
    };

  // ── Handler: Place Global DIY Kit Order ──
  const handlePlaceOrder = () => {
    setIsPlacingOrder(true);
    setTimeout(() => {
      setIsPlacingOrder(false);
      setOrderStatus("ordered");
      localStorage.setItem("harvestnet_global_diy_order", "ordered");
      setDiyStep("order_confirmed");
    }, 500);
  };

  // ── Handler: File / Camera Upload ──
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setTestPhotoUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // ── Handler: Preset Sample Strip ──
  const handleUsePresetPhoto = () => {
    const sampleStripSvg = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="320" height="120" viewBox="0 0 320 120"><rect width="320" height="120" fill="%23f3f4f6" rx="8"/><rect x="20" y="45" width="280" height="30" fill="%23ffffff" rx="4" stroke="%23d1d5db" stroke-width="1.5"/><rect x="40" y="48" width="40" height="24" fill="%2384cc16" rx="2"/><rect x="100" y="48" width="40" height="24" fill="%2322c55e" rx="2"/><rect x="160" y="48" width="40" height="24" fill="%23eab308" rx="2"/><rect x="220" y="48" width="40" height="24" fill="%233b82f6" rx="2"/><text x="60" y="95" font-family="sans-serif" font-size="10" fill="%236b7280" text-anchor="middle">pH 6.5</text><text x="120" y="95" font-family="sans-serif" font-size="10" fill="%236b7280" text-anchor="middle">N (Med)</text><text x="180" y="95" font-family="sans-serif" font-size="10" fill="%236b7280" text-anchor="middle">P (High)</text><text x="240" y="95" font-family="sans-serif" font-size="10" fill="%236b7280" text-anchor="middle">K (Opt)</text></svg>`;
    setTestPhotoUrl(sampleStripSvg);
  };

  // ── Handler: Run AI Analysis ──
  const handleAnalyzePhoto = () => {
    setDiyStep("analyzing");
    setTimeout(() => {
      setDiyStep("analyzed_result");
    }, 1200);
  };

  // ── Handler: Confirm & Update Chosen Field ──
  const handleConfirmUpdateField = () => {
    const chosenId = targetPlotId || selectedPlotId || plots[0]?.id;
    if (!chosenId) return;

    const chosenPlot = plots.find((p) => p.id === chosenId);

    const newMetrics: CustomSoilMetrics = {
      ph: 6.5,
      nitrogen: "Moderate",
      nitrogenStatus: "moderate",
      phosphorus: "High",
      phosphorusStatus: "high",
      potassium: "Low",
      potassiumStatus: "moderate",
      moisture: "38%",
      organicMatter: "1.20%",
      temperature: "24.5°C",
      isUpdated: true,
      testTimestamp: new Date().toLocaleDateString(),
    };

    setFieldMetrics((prev) => ({ ...prev, [chosenId]: newMetrics }));
    localStorage.setItem(
      `harvestnet_soil_metrics_${chosenId}`,
      JSON.stringify(newMetrics)
    );

    // Save global order status as ready
    localStorage.setItem("harvestnet_global_diy_order", "ready");
    setOrderStatus("ready");

    // Update plot canonical data
    updatePlot(chosenId, {
      raw: {
        ...chosenPlot?.raw,
        spatial_snapshot: {
          ...chosenPlot?.raw?.spatial_snapshot,
          soil_metrics: {
            ph_level: 6.5,
            organic_carbon_percentage: 1.2,
            texture_classification: "Calibrated Loam",
          },
        },
      },
    });

    setSelectedPlotId(chosenId);
    setIsSuccessPillVisible(true);
    setTimeout(() => setIsSuccessPillVisible(false), 4000);
    setDiyStep("overview");
  };

  // ══════════════════════════════════════════════════════════════
  // VIEW 1: INITIAL LIST OF LANDS + DIRECT DIY ACTION
  // ══════════════════════════════════════════════════════════════
  if (!selectedPlot && diyStep === "overview") {
    return (
      <PageShell
        title={t("soil_health_title")}
        subtitle={t("soil_select_land_sub")}
      >
        <div className="soil-lands-page-container">
          <div className="app-section-title" style={{ fontSize: 13, textTransform: "uppercase", letterSpacing: "0.05em", color: "#6b7280", marginBottom: 10 }}>
            {t("land_my_fields")}
          </div>

          <div className="soil-lands-list">
            {plots.map((p) => {
              const loc =
                p.locationName || p.raw?.location_name || "Bengaluru, Karnataka";
              return (
                <div
                  key={p.id}
                  className="soil-land-row"
                  onClick={() => {
                    setSelectedPlotId(p.id);
                    setDiyStep("overview");
                  }}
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

          {/* Minimal DIY Soil Health Kit Section on Main Page */}
          <div style={{ marginTop: 28, paddingTop: 20, borderTop: "1px solid var(--border-hairline, #f0f1f3)" }}>
            <div className="soil-order-box">
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                {orderStatus === "none" ? (
                  <Package size={20} color="#166534" />
                ) : (
                  <FlaskConical size={20} color="#166534" />
                )}
                <strong style={{ fontSize: 16, color: "#111827" }}>
                  {orderStatus === "none" ? t("soil_order_screen_title") : t("soil_diy_section_title")}
                </strong>
              </div>

              <p style={{ fontSize: 13.5, color: "#4b5563", margin: "0 0 16px 0", lineHeight: 1.5 }}>
                {orderStatus === "none"
                  ? "Check your soil with our at-home testing kit."
                  : t("soil_upload_desc")}
              </p>

              {orderStatus === "none" ? (
                <button
                  type="button"
                  className="app-btn-primary"
                  onClick={() => {
                    setDiyStep("order_kit");
                  }}
                >
                  <Package size={16} />
                  <span>{t("soil_order_kit_btn")}</span>
                </button>
              ) : (
                <button
                  type="button"
                  className="app-btn-primary"
                  onClick={() => {
                    setTargetPlotId(plots[0]?.id || null);
                    setDiyStep("upload_photo");
                  }}
                >
                  <Camera size={16} />
                  <span>Test your soil</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </PageShell>
    );
  }

  // ══════════════════════════════════════════════════════════════
  // VIEW 2: ORDER DIY KIT SCREEN (GLOBAL TO FARMER)
  // ══════════════════════════════════════════════════════════════
  if (diyStep === "order_kit") {
    return (
      <PageShell
        title={t("soil_order_screen_title")}
        subtitle="Global At-Home Soil Testing Kit"
        action={
          <button
            type="button"
            className="app-btn-secondary"
            onClick={() => setDiyStep("overview")}
          >
            <ArrowLeft size={14} />
            <span>{t("back")}</span>
          </button>
        }
      >
        <div className="soil-order-box">
          <div className="soil-product-banner">
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 4,
              }}
            >
              <Package size={18} color="#166534" />
              <strong className="soil-product-title">
                {t("soil_order_screen_title")}
              </strong>
            </div>
            <p className="soil-product-desc">
              Simple home soil test kit with colorimetric reagent strips.
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <label
                style={{
                  fontSize: 13,
                  fontWeight: 550,
                  color: "#374151",
                  display: "block",
                  marginBottom: 6,
                }}
              >
                {t("soil_delivery_address")}
              </label>
              <input
                type="text"
                className="app-input"
                value={deliveryAddress}
                onChange={(e) => setDeliveryAddress(e.target.value)}
                placeholder="Enter delivery address"
              />
            </div>

            <div>
              <label
                style={{
                  fontSize: 13,
                  fontWeight: 550,
                  color: "#374151",
                  display: "block",
                  marginBottom: 6,
                }}
              >
                {t("soil_quantity")}
              </label>
              <input
                type="text"
                className="app-input"
                value="1"
                disabled
                style={{ background: "#f9fafb", color: "#6b7280" }}
              />
            </div>

            <button
              type="button"
              className="app-btn-primary"
              style={{ marginTop: 8 }}
              onClick={handlePlaceOrder}
              disabled={isPlacingOrder}
            >
              {isPlacingOrder ? t("soil_placing_order") : t("soil_place_order")}
            </button>
          </div>
        </div>
      </PageShell>
    );
  }

  // ══════════════════════════════════════════════════════════════
  // VIEW 3: ORDER CONFIRMED SCREEN
  // ══════════════════════════════════════════════════════════════
  if (diyStep === "order_confirmed") {
    return (
      <PageShell
        title={t("soil_order_success_title")}
        subtitle="Kit Ordered"
        action={
          <button
            type="button"
            className="app-btn-secondary"
            onClick={() => setDiyStep("overview")}
          >
            <span>{t("back")}</span>
          </button>
        }
      >
        <div
          className="soil-order-box"
          style={{ textAlign: "center", padding: "32px 20px" }}
        >
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: "50%",
              background: "#f0fdf4",
              color: "#16a34a",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 16px auto",
            }}
          >
            <CheckCircle2 size={28} />
          </div>
          <h3
            style={{
              fontSize: 18,
              fontWeight: 600,
              color: "#111827",
              margin: "0 0 6px 0",
            }}
          >
            {t("soil_order_success_title")}
          </h3>
          <p style={{ fontSize: 14, color: "#6b7280", margin: "0 0 24px 0" }}>
            {t("soil_order_success_desc")}
          </p>

          <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
            <button
              type="button"
              className="app-btn-primary"
              onClick={() => {
                setTargetPlotId(plots[0]?.id || null);
                setDiyStep("upload_photo");
              }}
            >
              <Camera size={16} />
              <span>Test your soil</span>
            </button>
          </div>
        </div>
      </PageShell>
    );
  }

  // ══════════════════════════════════════════════════════════════
  // VIEW 4: TEST STRIP PHOTO UPLOAD / CAMERA SCREEN
  // ══════════════════════════════════════════════════════════════
  if (diyStep === "upload_photo" || diyStep === "analyzing") {
    return (
      <PageShell
        title={t("soil_upload_title")}
        subtitle="DIY Soil Testing Strip"
        action={
          <button
            type="button"
            className="app-btn-secondary"
            onClick={() => setDiyStep("overview")}
          >
            <ArrowLeft size={14} />
            <span>{t("back")}</span>
          </button>
        }
      >
        <div className="soil-order-box">
          <p style={{ fontSize: 13.5, color: "#4b5563", margin: "0 0 16px 0" }}>
            {t("soil_upload_desc")}
          </p>

          {/* Hidden File Inputs for Camera and File Upload */}
          <input
            type="file"
            accept="image/*"
            ref={fileInputRef}
            style={{ display: "none" }}
            onChange={handleFileUpload}
          />
          <input
            type="file"
            accept="image/*"
            capture="environment"
            ref={cameraInputRef}
            style={{ display: "none" }}
            onChange={handleFileUpload}
          />

          {/* Relative Mascot Placement */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16, background: "#f9fafb", padding: "10px 14px", borderRadius: 12, border: "1px solid #e5e7eb" }}>
            <FarmMascot expression="guiding" size={38} speechPosition="right" />
            <p style={{ margin: 0, fontSize: 13, color: "#374151", lineHeight: 1.4 }}>
              {t("soil_photo_prompt")}
            </p>
          </div>

          {!testPhotoUrl ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div
                className="soil-upload-dropzone"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload
                  size={32}
                  color="#6b7280"
                  style={{ margin: "0 auto 10px auto" }}
                />
                <strong
                  style={{
                    display: "block",
                    fontSize: 14.5,
                    color: "#111827",
                    marginBottom: 4,
                  }}
                >
                  {t("soil_upload_photo")}
                </strong>
                <span style={{ fontSize: 12.5, color: "#6b7280" }}>
                  {t("soil_select_photo_device")}
                </span>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 10,
                }}
              >
                <button
                  type="button"
                  className="app-btn-secondary"
                  style={{ justifyContent: "center" }}
                  onClick={() => cameraInputRef.current?.click()}
                >
                  <Camera size={15} />
                  <span>{t("soil_take_photo_btn")}</span>
                </button>
                <button
                  type="button"
                  className="app-btn-secondary"
                  style={{ justifyContent: "center" }}
                  onClick={handleUsePresetPhoto}
                >
                  <Sparkles size={15} />
                  <span>{t("soil_sample_strip")}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="soil-photo-preview-box">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={testPhotoUrl}
                alt="Test strip preview"
                style={{ width: "100%", height: "auto", display: "block" }}
              />
            </div>
          )}

          {testPhotoUrl && (
            <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
              <button
                type="button"
                className="app-btn-secondary"
                onClick={() => setTestPhotoUrl(null)}
              >
                <RotateCcw size={14} />
                <span>{t("soil_replace_photo")}</span>
              </button>

              <button
                type="button"
                className="app-btn-primary"
                style={{ flex: 1 }}
                disabled={diyStep === "analyzing"}
                onClick={handleAnalyzePhoto}
              >
                {diyStep === "analyzing" ? (
                  <>
                    <RefreshCw size={14} className="spin-slow" />
                    <span>{t("soil_analyzing_wait")}</span>
                  </>
                ) : (
                  <>
                    <FlaskConical size={14} />
                    <span>{t("soil_analyze_soil_test")}</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </PageShell>
    );
  }

  // ══════════════════════════════════════════════════════════════
  // VIEW 5: AI ANALYSIS RESULT SCREEN (CHOOSE FIELD TO UPDATE)
  // ══════════════════════════════════════════════════════════════
  if (diyStep === "analyzed_result") {
    const currentTargetId = targetPlotId || selectedPlotId || plots[0]?.id;

    return (
      <PageShell
        title={t("soil_test_results")}
        subtitle="AI Soil Health Analysis"
        action={
          <button
            type="button"
            className="app-btn-secondary"
            onClick={() => setDiyStep("overview")}
          >
            <ArrowLeft size={14} />
            <span>{t("back")}</span>
          </button>
        }
      >
        <div className="soil-order-box">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              paddingBottom: 12,
              borderBottom: "1px solid #f0f1f3",
            }}
          >
            <div>
              <strong style={{ fontSize: 15, color: "#111827" }}>
                {t("soil_test_results")}
              </strong>
              <div style={{ fontSize: 12.5, color: "#166534", marginTop: 2 }}>
                {t("soil_confidence_high")}
              </div>
            </div>
            <span className="soil-param-badge optimal">{t("soil_analyzed_badge")}</span>
          </div>

          {/* Results key-value list */}
          <div
            className="soil-params-flat-list"
            style={{ border: "none", margin: 0 }}
          >
            <div className="soil-param-flat-row" style={{ padding: "10px 0" }}>
              <span className="soil-param-key">pH</span>
              <div className="soil-param-val-group">
                <strong className="soil-param-val">6.5</strong>
                <span className="soil-param-badge optimal">Optimal</span>
              </div>
            </div>

            <div className="soil-param-flat-row" style={{ padding: "10px 0" }}>
              <span className="soil-param-key">Nitrogen</span>
              <div className="soil-param-val-group">
                <strong className="soil-param-val">Moderate</strong>
                <span className="soil-param-badge moderate">Calibrated</span>
              </div>
            </div>

            <div className="soil-param-flat-row" style={{ padding: "10px 0" }}>
              <span className="soil-param-key">Phosphorus</span>
              <div className="soil-param-val-group">
                <strong className="soil-param-val">High</strong>
                <span className="soil-param-badge high">Rich</span>
              </div>
            </div>

            <div className="soil-param-flat-row" style={{ padding: "10px 0" }}>
              <span className="soil-param-key">Potassium</span>
              <div className="soil-param-val-group">
                <strong className="soil-param-val">Low</strong>
                <span className="soil-param-badge moderate">Moderate</span>
              </div>
            </div>

            <div className="soil-param-flat-row" style={{ padding: "10px 0" }}>
              <span className="soil-param-key">Moisture</span>
              <span className="soil-param-val">38%</span>
            </div>

            <div
              className="soil-param-flat-row"
              style={{ padding: "10px 0", borderBottom: "none" }}
            >
              <span className="soil-param-key">Organic Carbon</span>
              <span className="soil-param-val">1.20%</span>
            </div>
          </div>

          {/* Choose field to update (Requirement #4) */}
          <div
            style={{
              background: "#f9fafb",
              padding: "14px",
              borderRadius: 12,
              border: "1px solid #e5e7eb",
              marginTop: 14,
              marginBottom: 14,
            }}
          >
            <label
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: "#374151",
                display: "block",
                marginBottom: 6,
              }}
            >
              Choose land to update:
            </label>
            <select
              className="app-select"
              value={currentTargetId || ""}
              onChange={(e) => setTargetPlotId(e.target.value)}
              style={{ width: "100%", background: "#ffffff" }}
            >
              {plots.map((p) => {
                const loc = p.locationName || p.raw?.location_name || "Bengaluru, Karnataka";
                return (
                  <option key={p.id} value={p.id}>
                    {p.name} ({loc})
                  </option>
                );
              })}
            </select>
          </div>

          <button
            type="button"
            className="app-btn-primary"
            onClick={handleConfirmUpdateField}
          >
            <Check size={15} />
            <span>{t("soil_update_soil_health")}</span>
          </button>
        </div>
      </PageShell>
    );
  }

  // ══════════════════════════════════════════════════════════════
  // VIEW 6: FIELD DETAIL & SOIL HEALTH PARAMETERS (Upper Map + Lower Params + DIY Action)
  // ══════════════════════════════════════════════════════════════
  if (!selectedPlot) return null;

  const loc =
    selectedPlot.locationName ||
    selectedPlot.raw?.location_name ||
    "Bengaluru, Karnataka";

  return (
    <PageShell
      title={selectedPlot.name}
      subtitle={loc}
      action={
        <button
          type="button"
          className="app-btn-secondary"
          onClick={() => setSelectedPlotId(null)}
        >
          <ArrowLeft size={14} />
          <span>{t("back")}</span>
        </button>
      }
    >
      <div className="soil-detail-layout">
        {/* Success toast if updated */}
        {isSuccessPillVisible && (
          <div
            style={{
              background: "#f0fdf4",
              border: "1px solid #bbf7d0",
              color: "#166534",
              padding: "10px 14px",
              borderRadius: 10,
              fontSize: 13.5,
              fontWeight: 500,
              display: "flex",
              alignItems: "center",
              gap: 8,
              marginBottom: 16,
            }}
          >
            <CheckCircle2 size={16} />
            <span>
              {t("soil_updated_badge")} — {selectedPlot.name}
            </span>
          </div>
        )}

        {/* 1. Upper Half: Field Boundary Map Preview */}
        <div className="soil-field-preview-card">
          <div className="soil-preview-badge-pill">{t("soil_field_boundary")}</div>
          <FieldMiniMap
            boundary={selectedPlot.raw?.boundary}
            fieldName={selectedPlot.name}
          />
        </div>

        {/* 2. Lower Half: Clean Soil Parameters List */}
        <div className="soil-params-flat-list">
          <div className="soil-param-flat-row">
            <span className="soil-param-key">pH</span>
            <div className="soil-param-val-group">
              <strong className="soil-param-val">{activeMetrics.ph}</strong>
              <span className={`soil-param-badge optimal`}>Optimal</span>
            </div>
          </div>

          <div className="soil-param-flat-row">
            <span className="soil-param-key">Nitrogen</span>
            <div className="soil-param-val-group">
              <strong className="soil-param-val">{activeMetrics.nitrogen}</strong>
              <span
                className={`soil-param-badge ${activeMetrics.nitrogenStatus}`}
              >
                {activeMetrics.nitrogenStatus === "optimal"
                  ? "Good"
                  : "Moderate"}
              </span>
            </div>
          </div>

          <div className="soil-param-flat-row">
            <span className="soil-param-key">Phosphorus</span>
            <div className="soil-param-val-group">
              <strong className="soil-param-val">
                {activeMetrics.phosphorus}
              </strong>
              <span
                className={`soil-param-badge ${activeMetrics.phosphorusStatus}`}
              >
                {activeMetrics.phosphorusStatus === "optimal"
                  ? "Good"
                  : "Moderate"}
              </span>
            </div>
          </div>

          <div className="soil-param-flat-row">
            <span className="soil-param-key">Potassium</span>
            <div className="soil-param-val-group">
              <strong className="soil-param-val">
                {activeMetrics.potassium}
              </strong>
              <span
                className={`soil-param-badge ${activeMetrics.potassiumStatus}`}
              >
                {activeMetrics.potassiumStatus === "optimal" ? "Good" : "Low"}
              </span>
            </div>
          </div>

          <div className="soil-param-flat-row">
            <span className="soil-param-key">Moisture</span>
            <strong className="soil-param-val">{activeMetrics.moisture}</strong>
          </div>

          <div className="soil-param-flat-row">
            <span className="soil-param-key">Organic Matter</span>
            <strong className="soil-param-val">
              {activeMetrics.organicMatter}
            </strong>
          </div>

          <div className="soil-param-flat-row">
            <span className="soil-param-key">Soil Temperature</span>
            <strong className="soil-param-val">
              {activeMetrics.temperature}
            </strong>
          </div>
        </div>

        {/* 3. DIY Soil Health Section with Contextual Mascot Guidance */}
        <div className="soil-diy-section">
          <div className="soil-diy-header-text">
            <h3>{t("soil_diy_section_title")}</h3>
            <p>
              {activeMetrics.isUpdated
                ? `${t("soil_latest_test")} (${activeMetrics.testTimestamp || "Recent"})`
                : t("soil_diy_check_desc")}
            </p>
          </div>

          {/* Contextual Mascot Speech Bubble */}
          <div className="soil-mascot-context-container">
            <FarmMascot expression="guiding" size={44} speechPosition="right" />
            <p className="soil-mascot-speech-text">
              {activeMetrics.isUpdated
                ? t("soil_mascot_analyzed")
                : orderStatus === "none"
                ? t("soil_mascot_no_order")
                : t("soil_mascot_ready")}
            </p>
          </div>

          {/* DIY Action Buttons */}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 4 }}>
            {orderStatus === "none" ? (
              <button
                type="button"
                className="app-btn-primary"
                onClick={() => setDiyStep("order_kit")}
              >
                <Package size={16} />
                <span>{t("soil_order_kit_btn")}</span>
              </button>
            ) : activeMetrics.isUpdated ? (
              <button
                type="button"
                className="app-btn-primary"
                onClick={() => {
                  setTargetPlotId(selectedPlot.id);
                  setDiyStep("upload_photo");
                }}
              >
                <Camera size={16} />
                <span>{t("soil_test_again")}</span>
              </button>
            ) : (
              <button
                type="button"
                className="app-btn-primary"
                onClick={() => {
                  setTargetPlotId(selectedPlot.id);
                  setDiyStep("upload_photo");
                }}
              >
                <Camera size={16} />
                <span>Test your soil</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </PageShell>
  );
}
