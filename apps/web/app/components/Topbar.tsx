"use client";

import { useState, useEffect } from "react";

export default function Topbar() {
  const [locationName, setLocationName] = useState("Meerut, Uttar Pradesh");
  const [coords, setCoords] = useState<{ lat: number; lng: number }>({ lat: 28.98, lng: 77.71 });
  const [locating, setLocating] = useState(false);

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = parseFloat(pos.coords.latitude.toFixed(4));
        const lng = parseFloat(pos.coords.longitude.toFixed(4));
        setCoords({ lat, lng });
        setLocationName(`${lat}°N, ${lng}°E (GPS Live)`);
        setLocating(false);

        // Store in localStorage for all pages to use
        localStorage.setItem("harvestnet_lat", lat.toString());
        localStorage.setItem("harvestnet_lng", lng.toString());
        localStorage.setItem("harvestnet_loc_name", `${lat}°N, ${lng}°E (GPS Live)`);
        window.dispatchEvent(new Event("harvestnet_location_changed"));
      },
      (err) => {
        console.warn("GPS error:", err);
        setLocating(false);
        alert("Could not fetch GPS coordinates. Using default location.");
      },
      { timeout: 10000 }
    );
  };

  useEffect(() => {
    const savedLat = localStorage.getItem("harvestnet_lat");
    const savedLng = localStorage.getItem("harvestnet_lng");
    const savedName = localStorage.getItem("harvestnet_loc_name");
    if (savedLat && savedLng) {
      setCoords({ lat: parseFloat(savedLat), lng: parseFloat(savedLng) });
      if (savedName) setLocationName(savedName);
    }
  }, []);

  return (
    <div className="topbar">
      <div className="topbar-left">
        <button
          onClick={handleUseCurrentLocation}
          className="location-badge"
          style={{ cursor: "pointer", border: "1px solid var(--green-400)", background: "var(--green-50)" }}
          title="Click to detect your real GPS location"
        >
          <span>📍</span>
          {locating ? "Detecting GPS..." : locationName}
          <span style={{ fontSize: 11, color: "var(--green-700)", textDecoration: "underline", marginLeft: 4 }}>
            {locating ? "⏳" : "Change"}
          </span>
        </button>

        <select className="lang-selector" defaultValue="EN">
          <option value="EN">EN (English)</option>
          <option value="HI">हिंदी (Hindi)</option>
          <option value="TA">தமிழ் (Tamil)</option>
          <option value="TE">తెలుగు (Telugu)</option>
          <option value="KN">ಕನ್ನಡ (Kannada)</option>
          <option value="MR">मराठी (Marathi)</option>
        </select>
      </div>

      <div className="topbar-right">
        <div className="user-badge">
          <span>Arjun Kumar (Farmer)</span>
          <div className="user-avatar">AK</div>
        </div>
      </div>
    </div>
  );
}
