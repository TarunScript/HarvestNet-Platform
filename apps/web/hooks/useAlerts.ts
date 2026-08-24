"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { OutbreakAlert } from "@/lib/types";
import { MOCK_ALERTS } from "@/lib/mock-data";

export interface DisplayAlert {
  type: "disease" | "weather" | "soil" | "market";
  icon: string;
  title: string;
  desc: string;
  time: string;
  tab: "All" | "Alerts" | "Advisories" | "System";
  isOutbreak?: boolean;
  raw?: OutbreakAlert;
}

const DEFAULT_ALERTS: DisplayAlert[] = [
  {
    type: "disease",
    icon: "🦠",
    title: "Disease Alert",
    desc: "Yellow Rust detected in your region",
    time: "2 hours ago",
    tab: "Alerts",
  },
  {
    type: "weather",
    icon: "🌧️",
    title: "Weather Advisory",
    desc: "Heavy rainfall expected in 3 days",
    time: "5 hours ago",
    tab: "Advisories",
  },
  {
    type: "soil",
    icon: "⚠️",
    title: "Soil Alert",
    desc: "Low Zinc detected in your soil",
    time: "1 day ago",
    tab: "Alerts",
  },
  {
    type: "market",
    icon: "📊",
    title: "Market Update",
    desc: "Wheat prices increased by 2.3%",
    time: "1 day ago",
    tab: "System",
  },
];

export function useAlerts(initialLat = 28.98, initialLng = 77.71) {
  const [liveAlerts, setLiveAlerts] = useState<DisplayAlert[]>([]);
  const [activeTab, setActiveTab] = useState<"All" | "Alerts" | "Advisories" | "System">("All");
  const [selectedAlert, setSelectedAlert] = useState<DisplayAlert | null>(null);
  const [loading, setLoading] = useState(false);

  const fetchAlerts = useCallback(async (lat = initialLat, lng = initialLng) => {
    setLoading(true);
    try {
      const data = await api.getRegionalAlerts(lat, lng);
      if (Array.isArray(data) && data.length > 0) {
        const mapped: DisplayAlert[] = data.map((alert) => ({
          type: "disease",
          icon: "🔴",
          title: `Regional Outbreak Alert: ${alert.severity}`,
          desc: `${alert.condition} (${alert.farmer_report_count} reported cases in geohash ${alert.geohash5km})`,
          time: "Just now",
          tab: "Alerts",
          isOutbreak: true,
          raw: alert,
        }));
        setLiveAlerts(mapped);
      } else {
        setLiveAlerts([]);
      }
    } catch (err) {
      console.warn("[useAlerts] Falling back to default alerts:", err);
      setLiveAlerts(
        MOCK_ALERTS.map((alert) => ({
          type: "disease",
          icon: "🔴",
          title: `Regional Outbreak Alert: ${alert.severity}`,
          desc: `${alert.condition} (${alert.farmer_report_count} reported cases in geohash ${alert.geohash5km})`,
          time: "Just now",
          tab: "Alerts",
          isOutbreak: true,
          raw: alert,
        }))
      );
    } finally {
      setLoading(false);
    }
  }, [initialLat, initialLng]);

  useEffect(() => {
    fetchAlerts();
  }, [fetchAlerts]);

  const allAlerts = [...liveAlerts, ...DEFAULT_ALERTS];
  const filteredAlerts =
    activeTab === "All" ? allAlerts : allAlerts.filter((a) => a.tab === activeTab);

  return {
    alerts: filteredAlerts,
    allAlerts,
    totalCount: allAlerts.length,
    activeTab,
    selectedAlert,
    loading,
    setActiveTab,
    setSelectedAlert,
    refetch: fetchAlerts,
  };
}
