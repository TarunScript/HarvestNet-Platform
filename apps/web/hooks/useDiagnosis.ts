"use client";

import { useState, useCallback } from "react";
import { api } from "@/lib/api";
import { DiagnosisResponse } from "@/lib/types";
import { MOCK_DIAGNOSIS_DISEASE } from "@/lib/mock-data";

export function useDiagnosis() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [crop, setCrop] = useState("Wheat");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<DiagnosisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selectFile = useCallback((file: File) => {
    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
    setResult(null);
    setError(null);
  }, []);

  const clear = useCallback(() => {
    setSelectedFile(null);
    setPreview(null);
    setResult(null);
    setError(null);
  }, []);

  const diagnose = useCallback(
    async (lat = 28.98, lng = 77.71) => {
      if (!selectedFile) return;

      setLoading(true);
      setError(null);

      try {
        const reader = new FileReader();
        reader.onload = async () => {
          try {
            const base64 = (reader.result as string).split(",")[1];
            const response = await api.diagnoseCrop({
              image_data: base64,
              crop,
              latitude: lat,
              longitude: lng,
            });
            setResult(response);
          } catch (err: any) {
            console.warn("[useDiagnosis] Using mock fallback:", err);
            setResult(MOCK_DIAGNOSIS_DISEASE);
            setError(err.message);
          } finally {
            setLoading(false);
          }
        };
        reader.readAsDataURL(selectedFile);
      } catch (err: any) {
        setResult(MOCK_DIAGNOSIS_DISEASE);
        setLoading(false);
        setError(err.message);
      }
    },
    [selectedFile, crop]
  );

  return {
    selectedFile,
    preview,
    crop,
    loading,
    result,
    error,
    setCrop,
    selectFile,
    clear,
    diagnose,
  };
}
