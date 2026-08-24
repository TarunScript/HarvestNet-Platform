"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { AdvisoryResponse } from "@/lib/types";
import { MOCK_ADVISORY } from "@/lib/mock-data";

export function useAdvisory(initialLat = 28.98, initialLng = 77.71, initialCrops = ["Rice"]) {
  const [data, setData] = useState<AdvisoryResponse>(MOCK_ADVISORY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [lat, setLat] = useState(initialLat.toString());
  const [lng, setLng] = useState(initialLng.toString());
  const [cropHistory, setCropHistory] = useState(initialCrops.join(", "));
  const [language, setLanguage] = useState("en");

  const fetchAdvisory = useCallback(
    async (customLat?: string, customLng?: string, customHistory?: string, customLang?: string) => {
      setLoading(true);
      setError(null);

      const targetLat = parseFloat(customLat || lat);
      const targetLng = parseFloat(customLng || lng);
      const targetHistory = (customHistory || cropHistory)
        .split(",")
        .map((s: string) => s.trim())
        .filter(Boolean);
      const targetLang = customLang || language;

      try {
        const res = await api.getAdvisory({
          latitude: targetLat,
          longitude: targetLng,
          current_crop_history: targetHistory,
          language: targetLang,
        });
        setData(res);
      } catch (err: any) {
        console.warn("[useAdvisory] Error fetching advisory:", err);
        setError(err.message || "Failed to fetch advisory");
      } finally {
        setLoading(false);
      }
    },
    [lat, lng, cropHistory, language]
  );

  // Sync with saved location and location changes
  useEffect(() => {
    if (typeof window === "undefined") return;

    const savedLat = localStorage.getItem("harvestnet_lat");
    const savedLng = localStorage.getItem("harvestnet_lng");
    if (savedLat && savedLng) {
      setLat(savedLat);
      setLng(savedLng);
      fetchAdvisory(savedLat, savedLng);
    } else {
      fetchAdvisory();
    }

    const handleLocChange = () => {
      const l = localStorage.getItem("harvestnet_lat");
      const g = localStorage.getItem("harvestnet_lng");
      if (l && g) {
        setLat(l);
        setLng(g);
        fetchAdvisory(l, g);
      }
    };

    window.addEventListener("harvestnet_location_changed", handleLocChange);
    return () => window.removeEventListener("harvestnet_location_changed", handleLocChange);
  }, []);

  return {
    data,
    loading,
    error,
    lat,
    lng,
    cropHistory,
    language,
    setLat,
    setLng,
    setCropHistory,
    setLanguage,
    fetchAdvisory,
  };
}
