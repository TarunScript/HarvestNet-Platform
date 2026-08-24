"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { PlotItem } from "@/lib/types";
import { DEMO_FARMER_ID, MOCK_PLOTS } from "@/lib/mock-data";

const STORAGE_KEY = "harvestnet_farmer_plots";
const STORAGE_LAST_OPENED = "lastOpenedFieldId";
const STORAGE_ACTIVE_FIELD = "harvestnet_active_field_id";
const STORAGE_DEFAULT_FIELD = "harvestnet_default_field_id";

export function usePlots(farmerId = DEMO_FARMER_ID) {
  const [defaultFieldId, setDefaultFieldIdState] = useState<string | null>(null);

  // Initialize with server-consistent state to eliminate hydration mismatch
  const [plots, setPlots] = useState<PlotItem[]>(() =>
    MOCK_PLOTS.map((p, idx) => ({ ...p, isDefault: idx === 0 }))
  );

  const [selectedPlot, setSelectedPlotState] = useState<PlotItem | null>(
    () => MOCK_PLOTS[0] || null
  );

  // Custom setter that supports value or function and always saves lastOpenedFieldId
  const setSelectedPlot = useCallback(
    (action: PlotItem | null | ((prev: PlotItem | null) => PlotItem | null)) => {
      setSelectedPlotState((prev) => {
        const next = typeof action === "function" ? action(prev) : action;
        if (next && typeof window !== "undefined") {
          try {
            localStorage.setItem(STORAGE_LAST_OPENED, next.id);
            localStorage.setItem(STORAGE_ACTIVE_FIELD, next.id);
          } catch {
            // ignore
          }
        }
        return next;
      });
    },
    []
  );

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Client-side hydration from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const activeId =
        localStorage.getItem(STORAGE_LAST_OPENED) ||
        localStorage.getItem(STORAGE_ACTIVE_FIELD);
      const defId = localStorage.getItem(STORAGE_DEFAULT_FIELD);

      if (defId) {
        setDefaultFieldIdState(defId);
      }

      if (saved) {
        const parsed: PlotItem[] = JSON.parse(saved);
        if (parsed && parsed.length > 0) {
          const withDefault = parsed.map((p, idx) => ({
            ...p,
            isDefault: defId ? p.id === defId : (p.isDefault ?? idx === 0),
          }));
          setPlots(withDefault);
          const found =
            (activeId ? withDefault.find((p) => p.id === activeId) : null) ||
            (defId ? withDefault.find((p) => p.id === defId) : null) ||
            withDefault.find((p) => p.isDefault) ||
            withDefault[0];

          if (found) {
            setSelectedPlot(found);
          }
        }
      }
    } catch (e) {
      console.warn("[usePlots] Client storage load error:", e);
    }
  }, [setSelectedPlot]);

  // Sync to localStorage whenever plots change
  useEffect(() => {
    if (typeof window !== "undefined" && plots.length > 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(plots));
    }
  }, [plots]);

  const fetchPlots = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getFarmerPlots(farmerId);
      if (res?.plots && res.plots.length > 0) {
        const plotDetails: PlotItem[] = await Promise.all(
          res.plots.map(async (p: any) => {
            try {
              const detail = await api.getPlotDetails(p.plot_id);
              const ndvi = detail.spatial_snapshot?.remote_sensing?.sentinel2_ndvi_mean ?? 0.62;
              const status: "Healthy" | "Moderate" | "At Risk" =
                ndvi > 0.6 ? "Healthy" : ndvi >= 0.3 ? "Moderate" : "At Risk";
              const statusClass: "healthy" | "moderate" | "at-risk" =
                ndvi > 0.6 ? "healthy" : ndvi >= 0.3 ? "moderate" : "at-risk";

              return {
                id: p.plot_id,
                name: p.label || "Plot",
                crop: p.crop_type || detail.crop_type || "Wheat",
                variety: p.crop_variety || detail.crop_variety || "Unknown / Not specified",
                locationName: p.location_name || detail.location_name,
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
                crop: p.crop_type || "Wheat",
                variety: p.crop_variety || "Unknown / Not specified",
                locationName: p.location_name,
                status: "Healthy" as const,
                statusClass: "healthy" as const,
                ndvi: 0.62,
                area: `${(p.area_hectares * 2.471).toFixed(1)} acres`,
                raw: p,
              };
            }
          })
        );

        // Merge backend plots with existing local plots
        setPlots((prev) => {
          const merged = [...plotDetails];
          prev.forEach((lp) => {
            if (!merged.some((mp) => mp.id === lp.id)) {
              merged.push(lp);
            }
          });
          const defId = typeof window !== "undefined" ? localStorage.getItem(STORAGE_DEFAULT_FIELD) : null;
          return merged.map((p, idx) => ({
            ...p,
            isDefault: defId ? p.id === defId : (p.isDefault ?? idx === 0),
          }));
        });

        setSelectedPlot((prev) => {
          const activeId = typeof window !== "undefined" ? localStorage.getItem(STORAGE_ACTIVE_FIELD) : null;
          const defId = typeof window !== "undefined" ? localStorage.getItem(STORAGE_DEFAULT_FIELD) : null;
          const targetId = activeId || defId || prev?.id;
          const found = (targetId ? plotDetails.find((p) => p.id === targetId) : null) || plotDetails[0] || prev;
          return found;
        });
      }
    } catch (err: any) {
      console.warn("[usePlots] Using cached/local plots:", err.message);
    } finally {
      setLoading(false);
    }
  }, [farmerId]);

  const createPlot = useCallback(
    async (
      targetFarmerId: string,
      plotData: {
        label: string;
        crop?: string;
        variety?: string;
        areaAcres?: string;
        soilType?: string;
        locationName?: string;
        boundary: any;
      }
    ) => {
      const newPlotId = `plot-${Date.now()}`;
      const acres = plotData.areaAcres || "5.0";
      const hectares = parseFloat(acres) / 2.471;
      const crop = plotData.crop || "Wheat";
      const variety = plotData.variety || "Unknown / Not specified";

      const newPlot: PlotItem = {
        id: newPlotId,
        name: plotData.label,
        crop,
        variety,
        locationName: plotData.locationName,
        status: "Healthy",
        statusClass: "healthy",
        ndvi: 0.68,
        area: `${acres} acres`,
        raw: {
          plot_id: newPlotId,
          farmer_id: targetFarmerId || farmerId,
          label: plotData.label,
          crop_type: crop,
          crop_variety: variety,
          location_name: plotData.locationName,
          area_hectares: hectares,
          boundary: plotData.boundary,
        },
      };

      // Instantly save to state and persistent storage
      setPlots((prev) => {
        const nextPlots = [newPlot, ...prev.filter((p) => p.id !== newPlotId)];
        if (typeof window !== "undefined") {
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(nextPlots));
          } catch {
            // ignore
          }
        }
        return nextPlots;
      });
      setSelectedPlot(newPlot);

      // Attempt backend sync in background
      try {
        const res = await api.createPlot(targetFarmerId || farmerId, {
          label: plotData.label,
          crop_type: crop,
          crop_variety: variety,
          location_name: plotData.locationName,
          boundary: plotData.boundary,
        });
        if (res?.plot_id && res.plot_id !== newPlotId) {
          newPlot.id = res.plot_id;
          if (newPlot.raw) newPlot.raw.plot_id = res.plot_id;
        }
      } catch (err) {
        console.warn("Backend plot sync fallback, saved locally:", err);
      }

      return { plot_id: newPlot.id };
    },
    [farmerId, setSelectedPlot]
  );

  const updatePlot = useCallback(
    async (plotId: string, updates: Partial<PlotItem>) => {
      setPlots((prev) => {
        const nextPlots = prev.map((p) => {
          if (p.id === plotId) {
            const boundary = updates.raw?.boundary || p.raw?.boundary;
            const acres = parseFloat(updates.area || p.area) || ((p.raw?.area_hectares ?? 0) * 2.471);
            const updated: PlotItem = {
              ...p,
              ...updates,
              raw: {
                ...(p.raw || {}),
                ...(updates.raw || {}),
                plot_id: plotId,
                label: updates.name || p.name,
                crop_type: updates.crop || p.crop,
                crop_variety: updates.variety || p.variety,
                location_name: updates.locationName || p.locationName,
                area_hectares: acres / 2.471,
                boundary: boundary || p.raw?.boundary,
              },
            };
            return updated;
          }
          return p;
        });

        if (typeof window !== "undefined") {
          try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(nextPlots));
          } catch {
            // ignore
          }
        }
        return nextPlots;
      });

      setSelectedPlot((prev) => {
        if (prev?.id === plotId) {
          const boundary = updates.raw?.boundary || prev.raw?.boundary;
          const acres = parseFloat(updates.area || prev.area) || ((prev.raw?.area_hectares ?? 0) * 2.471);
          const updated: PlotItem = {
            ...prev,
            ...updates,
            raw: {
              ...(prev.raw || {}),
              ...(updates.raw || {}),
              plot_id: plotId,
              label: updates.name || prev.name,
              crop_type: updates.crop || prev.crop,
              crop_variety: updates.variety || prev.variety,
              location_name: updates.locationName || prev.locationName,
              area_hectares: acres / 2.471,
              boundary: boundary || prev.raw?.boundary,
            },
          };
          return updated;
        }
        return prev;
      });

      // Background backend sync
      try {
        await api.updatePlot(plotId, {
          label: updates.name,
          crop_type: updates.crop,
          crop_variety: updates.variety,
          location_name: updates.locationName,
          boundary: updates.raw?.boundary,
        });
      } catch (err) {
        console.warn("Backend plot update fallback:", err);
      }
    },
    [setSelectedPlot]
  );

  const deletePlot = useCallback(
    async (plotId: string) => {
      setPlots((prev) => {
        const remaining = prev.filter((p) => p.id !== plotId);
        setSelectedPlotState((current) => {
          if (current?.id === plotId) {
            const nextPlot = remaining[0] || null;
            if (nextPlot && typeof window !== "undefined") {
              try {
                localStorage.setItem(STORAGE_LAST_OPENED, nextPlot.id);
                localStorage.setItem(STORAGE_ACTIVE_FIELD, nextPlot.id);
              } catch {
                // ignore
              }
            } else if (typeof window !== "undefined") {
              try {
                localStorage.removeItem(STORAGE_LAST_OPENED);
                localStorage.removeItem(STORAGE_ACTIVE_FIELD);
              } catch {
                // ignore
              }
            }
            return nextPlot;
          }
          return current;
        });
        return remaining;
      });

      try {
        await api.deletePlot(plotId);
      } catch (err) {
        console.warn("Backend plot deletion fallback:", err);
      }
    },
    []
  );

  const selectPlot = useCallback(
    (plotId: string) => {
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem(STORAGE_LAST_OPENED, plotId);
          localStorage.setItem(STORAGE_ACTIVE_FIELD, plotId);
        } catch {
          // ignore
        }
      }
      const found = plots.find((p) => p.id === plotId);
      if (found) {
        setSelectedPlot(found);
      }
    },
    [plots, setSelectedPlot]
  );

  const setDefaultField = useCallback(
    (plotId: string) => {
      if (typeof window !== "undefined") {
        localStorage.setItem(STORAGE_DEFAULT_FIELD, plotId);
      }
      setDefaultFieldIdState(plotId);
      setPlots((prev) =>
        prev.map((p) => ({
          ...p,
          isDefault: p.id === plotId,
          raw: p.raw ? { ...p.raw, is_default: p.id === plotId } : undefined,
        }))
      );
    },
    []
  );

  return {
    plots,
    selectedPlot,
    setSelectedPlot,
    selectPlot,
    setDefaultField,
    defaultFieldId,
    loading,
    error,
    fetchPlots,
    createPlot,
    updatePlot,
    deletePlot,
  };
}
