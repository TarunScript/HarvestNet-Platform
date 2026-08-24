"use client";

import { useState, useCallback } from "react";
import { usePlots } from "@/hooks/usePlots";
import { PlotItem } from "@/lib/types";

/**
 * Multi-field selection state with camera position targets.
 */
export function useFieldSelector() {
  const { plots, loading } = usePlots();
  const [selectedIndex, setSelectedIndex] = useState(0);

  const selectedField: PlotItem | null = plots[selectedIndex] ?? plots[0] ?? null;

  const selectField = useCallback(
    (index: number) => {
      if (index >= 0 && index < plots.length) {
        setSelectedIndex(index);
      }
    },
    [plots.length]
  );

  const selectFieldById = useCallback(
    (id: string) => {
      const idx = plots.findIndex((p) => p.id === id);
      if (idx >= 0) setSelectedIndex(idx);
    },
    [plots]
  );

  return {
    fields: plots,
    selectedField,
    selectedIndex,
    selectField,
    selectFieldById,
    loading,
  };
}
