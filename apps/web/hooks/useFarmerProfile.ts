"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { FarmerProfile } from "@/lib/types";
import { DEMO_FARMER_ID, MOCK_FARMER_PROFILE } from "@/lib/mock-data";

export function useFarmerProfile(farmerId = DEMO_FARMER_ID) {
  const [profile, setProfile] = useState<FarmerProfile>(MOCK_FARMER_PROFILE);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getFarmerProfile(farmerId);
      setProfile(data);
    } catch (err: any) {
      console.warn("[useFarmerProfile] Using mock profile fallback:", err);
      setProfile(MOCK_FARMER_PROFILE);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [farmerId]);

  const updateConsent = useCallback(
    async (updates: Partial<FarmerProfile["consent"]>) => {
      try {
        const newConsent = { ...profile.consent, ...updates };
        const updated = await api.updateFarmerProfile(farmerId, {
          consent: newConsent,
        });
        setProfile(updated);
        return true;
      } catch (err) {
        console.error("Failed to update consent:", err);
        return false;
      }
    },
    [farmerId, profile]
  );

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  return {
    profile,
    loading,
    error,
    fetchProfile,
    updateConsent,
  };
}
