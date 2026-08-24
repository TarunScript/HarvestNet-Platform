"use client";

import { useState, useEffect, useMemo } from "react";
import { useWeather } from "@/hooks/useWeather";
import { useAdvisory } from "@/hooks/useAdvisory";
import { useAlerts } from "@/hooks/useAlerts";
import { generateFieldEvents, FieldEvent } from "@/lib/field-events";

/**
 * Consumes useWeather, useAdvisory, and useAlerts to produce
 * a unified FieldEvent[] array that drives the 3D environmental layer.
 */
export function useFieldEvents() {
  const { current: weather, loading: weatherLoading } = useWeather();
  const { data: advisory, loading: advisoryLoading } = useAdvisory();
  const { alerts, loading: alertsLoading } = useAlerts();

  const loading = weatherLoading || advisoryLoading || alertsLoading;

  const events = useMemo<FieldEvent[]>(() => {
    if (loading) return [];
    return generateFieldEvents(
      weather,
      advisory,
      alerts.map((a, idx) => ({
        alert_id: a.raw?.alert_id || `alert-${idx}`,
        condition: a.title,
        severity: a.raw?.severity || "MEDIUM",
        farmer_report_count: a.raw?.farmer_report_count || 1,
        advisory: a.desc,
      }))
    );
  }, [weather, advisory, alerts, loading]);

  const [selectedEvent, setSelectedEvent] = useState<FieldEvent | null>(null);

  // Clear selection when events change
  useEffect(() => {
    if (selectedEvent && !events.find((e) => e.id === selectedEvent.id)) {
      setSelectedEvent(null);
    }
  }, [events, selectedEvent]);

  return {
    events,
    loading,
    selectedEvent,
    setSelectedEvent,
    clearSelection: () => setSelectedEvent(null),
  };
}
