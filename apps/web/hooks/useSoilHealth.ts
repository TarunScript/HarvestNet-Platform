"use client";

import { useState, useCallback } from "react";
import { api } from "@/lib/api";
import { SoilTestResult } from "@/lib/types";
import { MOCK_SOIL_RESULT, DEMO_FARMER_ID } from "@/lib/mock-data";

export interface SoilParameter {
  label: string;
  value: string;
  indicator: "Optimal" | "Medium" | "High" | "Low";
  indicatorClass: "optimal" | "medium" | "high" | "low";
}

const DEFAULT_PARAMS: SoilParameter[] = [
  { label: "pH", value: "6.4", indicator: "Optimal", indicatorClass: "optimal" },
  { label: "Organic Carbon", value: "0.82%", indicator: "Medium", indicatorClass: "medium" },
  { label: "Nitrogen (N)", value: "245 kg/ha", indicator: "High", indicatorClass: "high" },
  { label: "Phosphorus (P)", value: "18 kg/ha", indicator: "Medium", indicatorClass: "medium" },
  { label: "Potassium (K)", value: "210 kg/ha", indicator: "Medium", indicatorClass: "medium" },
];

export function useSoilHealth(farmerId = DEMO_FARMER_ID) {
  const [params] = useState<SoilParameter[]>(DEFAULT_PARAMS);
  const [diyResult, setDiyResult] = useState<SoilTestResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State for DIY Test
  const [jarSand, setJarSand] = useState("40");
  const [jarSilt, setJarSilt] = useState("35");
  const [jarClay, setJarClay] = useState("25");
  const [phBand, setPhBand] = useState("yellow_green");
  const [omBand, setOmBand] = useState("medium");
  const [drainMins, setDrainMins] = useState("12");

  const submitDIYTest = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await api.submitSoilTest({
        farmer_id: farmerId,
        method: "diy_manual",
        observed_inputs: {
          jar_test_ratio: {
            sand_pct: parseFloat(jarSand) || 40,
            silt_pct: parseFloat(jarSilt) || 35,
            clay_pct: parseFloat(jarClay) || 25,
          },
          ph_strip_color_band: phBand,
          soil_color_om_band: omBand,
          drainage_test_minutes: parseInt(drainMins) || 12,
        },
      });
      setDiyResult(res);
    } catch (err: any) {
      console.warn("[useSoilHealth] Error submitting DIY test, using fallback:", err);
      setDiyResult(MOCK_SOIL_RESULT);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [farmerId, jarSand, jarSilt, jarClay, phBand, omBand, drainMins]);

  return {
    params,
    diyResult,
    loading,
    error,
    jarSand,
    jarSilt,
    jarClay,
    phBand,
    omBand,
    drainMins,
    setJarSand,
    setJarSilt,
    setJarClay,
    setPhBand,
    setOmBand,
    setDrainMins,
    submitDIYTest,
  };
}
