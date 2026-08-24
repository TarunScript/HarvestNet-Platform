"use client";

import { useState, useEffect, useCallback } from "react";

export interface LocationState {
  lat: number;
  lng: number;
  locationName: string;
  isLocating: boolean;
}

const DEFAULT_LAT = 28.98;
const DEFAULT_LNG = 77.71;
const DEFAULT_NAME = "Meerut, Uttar Pradesh";

export function useLocation() {
  const [location, setLocation] = useState<LocationState>({
    lat: DEFAULT_LAT,
    lng: DEFAULT_LNG,
    locationName: DEFAULT_NAME,
    isLocating: false,
  });

  // Read saved coordinates on mount
  useEffect(() => {
    if (typeof window === "undefined") return;

    const savedLat = localStorage.getItem("harvestnet_lat");
    const savedLng = localStorage.getItem("harvestnet_lng");
    const savedName = localStorage.getItem("harvestnet_loc_name");

    if (savedLat && savedLng) {
      setLocation((prev: LocationState) => ({
        ...prev,
        lat: parseFloat(savedLat),
        lng: parseFloat(savedLng),
        locationName: savedName || `${savedLat}°N, ${savedLng}°E`,
      }));
    }

    const handleExternalChange = () => {
      const l = localStorage.getItem("harvestnet_lat");
      const g = localStorage.getItem("harvestnet_lng");
      const n = localStorage.getItem("harvestnet_loc_name");
      if (l && g) {
        setLocation((prev: LocationState) => ({
          ...prev,
          lat: parseFloat(l),
          lng: parseFloat(g),
          locationName: n || `${l}°N, ${g}°E`,
        }));
      }
    };

    window.addEventListener("harvestnet_location_changed", handleExternalChange);
    return () => window.removeEventListener("harvestnet_location_changed", handleExternalChange);
  }, []);

  const detectLocation = useCallback(() => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    setLocation((prev: LocationState) => ({ ...prev, isLocating: true }));

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = parseFloat(pos.coords.latitude.toFixed(4));
        const lng = parseFloat(pos.coords.longitude.toFixed(4));
        const locName = `${lat}°N, ${lng}°E (GPS Live)`;

        localStorage.setItem("harvestnet_lat", lat.toString());
        localStorage.setItem("harvestnet_lng", lng.toString());
        localStorage.setItem("harvestnet_loc_name", locName);

        setLocation({
          lat,
          lng,
          locationName: locName,
          isLocating: false,
        });

        window.dispatchEvent(new Event("harvestnet_location_changed"));
      },
      (err) => {
        console.warn("GPS error:", err);
        setLocation((prev: LocationState) => ({ ...prev, isLocating: false }));
        alert("Could not fetch GPS coordinates. Using default location.");
      },
      { timeout: 10000 }
    );
  }, []);

  return {
    ...location,
    detectLocation,
  };
}
