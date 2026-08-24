"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { PlotItem } from "@/lib/types";
import { Navigation, Plus, Menu, MessageSquare, ChevronDown, Check, Sprout, Layers, User, CloudSun } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";
import { useWeather, CurrentWeather } from "@/hooks/useWeather";

interface FlatMapProps {
  field: PlotItem | null;
  allPlots: PlotItem[];
  onOpenManageFields: () => void;
  onSelectPlot: (plotId: string) => void;
  onMenuToggle: () => void;
  isDrawingMode: boolean;
  drawnPoints: [number, number][];
  onMapClickAddPoint: (point: [number, number]) => void;
  onUpdatePoint: (index: number, newPoint: [number, number]) => void;
  onInsertPoint: (index: number, newPoint: [number, number]) => void;
  mapInstanceHookRef?: React.MutableRefObject<any>;
  onOpenAccount?: () => void;
  farmerInitials?: string;
  isChatOpen?: boolean;
  onChatToggle?: () => void;
}

type LayerMode = "satellite" | "osm";

// ── Seeded Pseudo-Random Number Generator (PRNG) for 100% Deterministic Locations ──
function mulberry32(a: number) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function stringToSeed(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash) + 12345;
}

import { getCropVisualType } from "@/lib/crops";

// ── Globally Neutral Light Natural Agricultural Soil Palette ──
const getCropTheme = (cropName = "") => {
  const type = getCropVisualType(cropName);
  let badgeColor = "#059669";
  let tint = "rgba(5, 150, 105, 0.18)";

  if (type === "wheat") {
    badgeColor = "#d97706";
    tint = "rgba(217, 119, 6, 0.18)";
  } else if (type === "rice") {
    badgeColor = "#16a34a";
    tint = "rgba(22, 163, 74, 0.18)";
  } else if (type === "sugarcane") {
    badgeColor = "#0d9488";
    tint = "rgba(13, 148, 136, 0.18)";
  } else if (type === "maize") {
    badgeColor = "#ea580c";
    tint = "rgba(234, 88, 12, 0.18)";
  } else if (type === "cotton") {
    badgeColor = "#475569";
    tint = "rgba(71, 85, 105, 0.18)";
  } else if (type === "legumes") {
    badgeColor = "#2563eb";
    tint = "rgba(37, 99, 235, 0.18)";
  } else if (type === "oilseeds") {
    badgeColor = "#ca8a04";
    tint = "rgba(202, 138, 4, 0.18)";
  } else if (type === "vegetables") {
    badgeColor = "#65a30d";
    tint = "rgba(101, 163, 13, 0.18)";
  } else if (type === "fruits") {
    badgeColor = "#b45309";
    tint = "rgba(180, 83, 9, 0.18)";
  } else if (type === "fallow") {
    badgeColor = "#64748b";
    tint = "rgba(100, 116, 139, 0.18)";
  }

  return {
    stroke: "#A89462",
    edgeColor: "#BAA674",
    soilFill: "#D6C394",
    soilFillSubtle: "#DECDB0",
    type,
    badgeColor,
    tint,
  };
};

// ── Pure SVG Strings for Far-Zoom Marker Pins ──
function getCropPlantSvgPure(cropType: string): string {
  if (cropType === "maize") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 54 54" width="48" height="48">
      <path d="M 27 50 L 27 10" stroke="#d69e2e" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M 27 38 Q 12 34 6 22 Q 18 24 27 38" fill="#48bb78" stroke="#276749" stroke-width="1.2"/>
      <path d="M 27 38 Q 42 34 48 22 Q 36 24 27 38" fill="#48bb78" stroke="#276749" stroke-width="1.2"/>
      <path d="M 27 26 Q 14 20 8 8 Q 20 12 27 26" fill="#38a169" stroke="#22543d" stroke-width="1.2"/>
      <path d="M 27 26 Q 40 20 46 8 Q 34 12 27 26" fill="#38a169" stroke="#22543d" stroke-width="1.2"/>
      <path d="M 27 10 L 23 2 M 27 10 L 27 1 M 27 10 L 31 2" stroke="#ecc94b" stroke-width="2" stroke-linecap="round"/>
      <ellipse cx="27" cy="24" rx="3.5" ry="7" fill="#ecc94b" stroke="#b7791f" stroke-width="1.2"/>
    </svg>`;
  }

  if (cropType === "wheat") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 56" width="48" height="48">
      <path d="M 25 52 Q 24 30 25 8" stroke="#d69e2e" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M 25 52 Q 16 34 14 16" stroke="#b7791f" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M 25 52 Q 34 34 36 16" stroke="#b7791f" stroke-width="1.8" stroke-linecap="round"/>
      <ellipse cx="25" cy="12" rx="4.5" ry="10" fill="#f6e05e" stroke="#d69e2e" stroke-width="1.2"/>
      <path d="M 25 8 L 21 2 M 25 8 L 29 2 M 25 14 L 17 8 M 25 14 L 33 8 M 25 20 L 18 14 M 25 20 L 32 14" stroke="#b7791f" stroke-width="1.6" stroke-linecap="round"/>
      <ellipse cx="14" cy="18" rx="3.5" ry="7.5" fill="#f6e05e" stroke="#d69e2e" stroke-width="1" transform="rotate(-15 14 18)"/>
      <ellipse cx="36" cy="18" rx="3.5" ry="7.5" fill="#f6e05e" stroke="#d69e2e" stroke-width="1" transform="rotate(15 36 18)"/>
    </svg>`;
  }

  if (cropType === "cotton") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 54 54" width="48" height="48">
      <path d="M 27 50 L 27 22 M 27 34 Q 16 30 10 20 M 27 28 Q 38 24 44 16 M 27 22 Q 20 14 18 8 M 27 22 Q 34 14 36 8" stroke="#4a3e33" stroke-width="2.6" stroke-linecap="round" fill="none"/>
      <circle cx="27" cy="18" r="6.2" fill="#ffffff" stroke="#cbd5e0" stroke-width="1.4"/>
      <circle cx="10" cy="20" r="5.2" fill="#ffffff" stroke="#cbd5e0" stroke-width="1.3"/>
      <circle cx="44" cy="16" r="5.5" fill="#ffffff" stroke="#cbd5e0" stroke-width="1.3"/>
      <circle cx="18" cy="8" r="4.8" fill="#ffffff" stroke="#cbd5e0" stroke-width="1.2"/>
      <circle cx="36" cy="8" r="4.8" fill="#ffffff" stroke="#cbd5e0" stroke-width="1.2"/>
      <path d="M 27 25 L 24 23 L 27 21 L 30 23 Z" fill="#48bb78"/>
      <path d="M 10 26 L 8 24 L 10 22 L 12 24 Z" fill="#48bb78"/>
      <path d="M 44 22 L 42 20 L 44 18 L 46 20 Z" fill="#48bb78"/>
    </svg>`;
  }

  if (cropType === "sugarcane") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 60" width="48" height="48">
      <path d="M 20 56 L 20 12" stroke="#285e61" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="20" cy="42" r="2.2" fill="#16342e"/>
      <circle cx="20" cy="28" r="2.2" fill="#16342e"/>
      <path d="M 30 56 L 30 16" stroke="#234e52" stroke-width="3.5" stroke-linecap="round"/>
      <circle cx="30" cy="44" r="2.2" fill="#16342e"/>
      <circle cx="30" cy="30" r="2.2" fill="#16342e"/>
      <path d="M 20 12 Q 10 4 2 2" stroke="#48bb78" stroke-width="2.4" stroke-linecap="round" fill="none"/>
      <path d="M 20 12 Q 22 2 24 0" stroke="#38a169" stroke-width="2.4" stroke-linecap="round" fill="none"/>
      <path d="M 30 16 Q 40 8 48 4" stroke="#48bb78" stroke-width="2.4" stroke-linecap="round" fill="none"/>
      <path d="M 30 16 Q 26 6 25 2" stroke="#38a169" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    </svg>`;
  }

  if (cropType === "rice" || cropType === "paddy") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52" width="48" height="48">
      <path d="M 26 48 Q 16 30 4 18" stroke="#48bb78" stroke-width="2.8" stroke-linecap="round" fill="none"/>
      <path d="M 26 48 Q 20 24 12 8" stroke="#38a169" stroke-width="2.6" stroke-linecap="round" fill="none"/>
      <path d="M 26 48 Q 26 22 26 4" stroke="#48bb78" stroke-width="2.8" stroke-linecap="round" fill="none"/>
      <path d="M 26 48 Q 32 24 40 8" stroke="#38a169" stroke-width="2.6" stroke-linecap="round" fill="none"/>
      <path d="M 26 48 Q 36 30 48 18" stroke="#48bb78" stroke-width="2.8" stroke-linecap="round" fill="none"/>
      <path d="M 26 14 Q 22 6 18 10" stroke="#ecc94b" stroke-width="2" stroke-linecap="round" fill="none"/>
      <path d="M 26 16 Q 30 8 34 12" stroke="#ecc94b" stroke-width="2" stroke-linecap="round" fill="none"/>
      <circle cx="26" cy="48" r="3.5" fill="#173021"/>
    </svg>`;
  }

  if (cropType === "legumes") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52" width="48" height="48">
      <path d="M 26 50 L 26 24" stroke="#2b6cb0" stroke-width="2.5" stroke-linecap="round"/>
      <ellipse cx="16" cy="20" rx="8" ry="12" fill="#48bb78" stroke="#22543d" stroke-width="1.2" transform="rotate(-30 16 20)"/>
      <ellipse cx="36" cy="20" rx="8" ry="12" fill="#48bb78" stroke="#22543d" stroke-width="1.2" transform="rotate(30 36 20)"/>
      <ellipse cx="26" cy="14" rx="8" ry="12" fill="#38a169" stroke="#22543d" stroke-width="1.2"/>
      <path d="M 26 28 Q 18 36 14 44" stroke="#68d391" stroke-width="3" stroke-linecap="round" fill="none"/>
      <path d="M 26 32 Q 34 38 38 46" stroke="#68d391" stroke-width="3" stroke-linecap="round" fill="none"/>
    </svg>`;
  }

  if (cropType === "oilseeds") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 54 54" width="48" height="48">
      <path d="M 27 50 L 27 16" stroke="#38a169" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="27" cy="16" r="7" fill="#ecc94b" stroke="#d69e2e" stroke-width="1.4"/>
      <circle cx="16" cy="22" r="5" fill="#f6e05e" stroke="#d69e2e" stroke-width="1.2"/>
      <circle cx="38" cy="22" r="5" fill="#f6e05e" stroke="#d69e2e" stroke-width="1.2"/>
      <circle cx="27" cy="16" r="3" fill="#b7791f"/>
      <path d="M 27 34 Q 14 30 8 20" stroke="#48bb78" stroke-width="2" fill="none"/>
      <path d="M 27 34 Q 40 30 46 20" stroke="#48bb78" stroke-width="2" fill="none"/>
    </svg>`;
  }

  if (cropType === "vegetables") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52" width="48" height="48">
      <ellipse cx="26" cy="30" rx="18" ry="14" fill="#48bb78" stroke="#22543d" stroke-width="1.4"/>
      <ellipse cx="18" cy="24" rx="10" ry="14" fill="#38a169" stroke="#22543d" stroke-width="1.2" transform="rotate(-15 18 24)"/>
      <ellipse cx="34" cy="24" rx="10" ry="14" fill="#38a169" stroke="#22543d" stroke-width="1.2" transform="rotate(15 34 24)"/>
      <circle cx="26" cy="20" r="8" fill="#68d391" stroke="#276749" stroke-width="1.2"/>
    </svg>`;
  }

  if (cropType === "fruits") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 54 54" width="48" height="48">
      <path d="M 27 50 L 27 28" stroke="#744210" stroke-width="4" stroke-linecap="round"/>
      <circle cx="27" cy="22" r="16" fill="#38a169" stroke="#22543d" stroke-width="1.5"/>
      <circle cx="20" cy="18" r="4.5" fill="#f56565" stroke="#9b2c2c" stroke-width="1"/>
      <circle cx="34" cy="20" r="4.5" fill="#ed8936" stroke="#9c4221" stroke-width="1"/>
      <circle cx="26" cy="28" r="4.5" fill="#ecc94b" stroke="#975a16" stroke-width="1"/>
    </svg>`;
  }

  if (cropType === "fallow") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 48" width="48" height="48">
      <ellipse cx="26" cy="26" rx="20" ry="14" fill="#4a5568" stroke="#2d3748" stroke-width="1.5"/>
      <ellipse cx="26" cy="24" rx="14" ry="9" fill="#718096" stroke="#4a5568" stroke-width="1.2"/>
      <path d="M 12 36 L 40 36" stroke="#a0aec0" stroke-width="2" stroke-dasharray="3,3"/>
    </svg>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 48" width="48" height="48">
    <ellipse cx="26" cy="26" rx="20" ry="14" fill="#38a169" stroke="#1c452e" stroke-width="1.5"/>
    <ellipse cx="26" cy="24" rx="15" ry="10" fill="#48bb78" stroke="#22543d" stroke-width="1.2"/>
    <ellipse cx="26" cy="22" rx="10" ry="7" fill="#68d391" stroke="#276749" stroke-width="1.2"/>
    <circle cx="26" cy="20" r="4.5" fill="#a7f3d0"/>
  </svg>`;
}

function getFarZoomCropIconHtml(cropType: string, isSelected: boolean): string {
  const pureSvg = getCropPlantSvgPure(cropType);
  return `
    <div style="
      display: flex;
      align-items: flex-end;
      justify-content: center;
      cursor: pointer;
      pointer-events: auto;
      transform: scale(${isSelected ? "1.15" : "1.0"});
      filter: drop-shadow(0 3px 6px rgba(0,0,0,0.45));
    ">
      ${pureSvg}
    </div>
  `;
}

function getWindCompass(deg = 0): string {
  const directions = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
  const index = Math.round(((deg % 360) + 360) % 360 / 22.5) % 16;
  return directions[index];
}

// ── Pure Vector Weather Icons (Agricultural Map Integrated Style) ──
function getVectorWeatherSvg(
  condType: "sun" | "moon" | "partly_cloudy" | "rain" | "storm" | "wind" | "heat",
  isMini = false
): string {
  if (isMini) {
    if (condType === "sun") {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18">
        <circle cx="12" cy="12" r="5" fill="#f59e0b" />
        <g stroke="#f59e0b" stroke-width="1.8" stroke-linecap="round">
          <line x1="12" y1="2" x2="12" y2="4" /><line x1="12" y1="20" x2="12" y2="22" />
          <line x1="2" y1="12" x2="4" y2="12" /><line x1="20" y1="12" x2="22" y2="12" />
        </g>
      </svg>`;
    }
    if (condType === "moon") {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18">
        <path d="M 16 4 C 10 4 6 9 6 14 C 6 19 10 22 16 22 C 12 20 10 16 10 14 C 10 10 12 6 16 4 Z" fill="#94a3b8" />
      </svg>`;
    }
    if (condType === "rain") {
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18">
        <path d="M 6 14 C 4 14 2 12 2 10 C 2 8 3.5 6.5 5.5 6.2 C 6.5 3.5 9 2 12 2 C 15.5 2 18 4 18.8 7 C 20.5 7.5 22 9 22 11 C 22 13 20 14 18 14 Z" fill="#64748b" />
        <line x1="7" y1="17" x2="5" y2="22" stroke="#38bdf8" stroke-width="1.6" stroke-linecap="round" />
        <line x1="12" y1="17" x2="10" y2="22" stroke="#38bdf8" stroke-width="1.6" stroke-linecap="round" />
        <line x1="17" y1="17" x2="15" y2="22" stroke="#38bdf8" stroke-width="1.6" stroke-linecap="round" />
      </svg>`;
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18">
      <path d="M 6 16 C 4 16 2 14 2 12 C 2 10 3.5 8.5 5.5 8.2 C 6.5 5.5 9 4 12 4 C 15.5 4 18 6 18.8 9 C 20.5 9.5 22 11 22 13 C 22 15 20 16 18 16 Z" fill="#94a3b8" />
    </svg>`;
  }

  // ── Cluster of 2–3 Stylized Clouds (Main 100%, Medium 70%, Small 45%) ──
  if (condType === "partly_cloudy") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 100" width="150" height="94" class="geo-weather-svg-shape">
      <defs>
        <radialGradient id="sunPartGlowLarge" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fef08a"/>
          <stop offset="60%" stop-color="#f59e0b"/>
          <stop offset="100%" stop-color="#d97706"/>
        </radialGradient>
        <linearGradient id="mainCloudGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="65%" stop-color="#f1f5f9"/>
          <stop offset="100%" stop-color="#cbd5e1"/>
        </linearGradient>
        <linearGradient id="mediumCloudGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="70%" stop-color="#f8fafc"/>
          <stop offset="100%" stop-color="#d1d5db"/>
        </linearGradient>
        <linearGradient id="smallCloudGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="100%" stop-color="#e2e8f0"/>
        </linearGradient>
        <filter id="clusterSoftShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="4" stdDeviation="4.5" flood-color="rgba(15,23,42,0.24)"/>
        </filter>
      </defs>

      <!-- Background Sun Element Peeking Behind Clouds -->
      <circle cx="58" cy="24" r="16" fill="url(#sunPartGlowLarge)" stroke="#d97706" stroke-width="1.6"/>
      <g stroke="#f59e0b" stroke-width="2.4" stroke-linecap="round" opacity="0.95">
        <line x1="58" y1="2" x2="58" y2="6" />
        <line x1="40" y1="12" x2="43" y2="15" />
        <line x1="76" y1="12" x2="73" y2="15" />
        <line x1="80" y1="24" x2="76" y2="24" />
      </g>

      <!-- 1. Medium Cloud (Background / Offset Left) ~70px wide -->
      <g transform="translate(6, 14) rotate(-3 36 22)" opacity="0.94">
        <path d="M 18 36 C 10 36 4 30.5 4 23.5 C 4 17.5 9 13 15 12.5 C 18 4.5 25.5 0 34.5 0 C 44.5 0 52.5 6.5 54.5 16 C 60 16.5 64 21 64 26.5 C 64 33 59 36 53 36 Z"
          fill="url(#mediumCloudGrad)" stroke="#94a3b8" stroke-width="1.8" stroke-linejoin="round" filter="url(#clusterSoftShadow)"/>
        <path d="M 16 16 C 20 8 26 4 34 4" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round" fill="none" opacity="0.8"/>
      </g>

      <!-- 2. Small Cloud (Background / Offset Upper Right) ~48px wide -->
      <g transform="translate(100, 6) rotate(4 24 16)" opacity="0.88">
        <path d="M 12 26 C 6.5 26 2 22 2 17 C 2 12.5 5.5 9.2 10 8.8 C 12 3 17.5 0 24 0 C 31 0 37 4.5 38.5 11.5 C 42.5 12 45 15.5 45 19.5 C 45 24 41.5 26 37 26 Z"
          fill="url(#smallCloudGrad)" stroke="#94a3b8" stroke-width="1.5" stroke-linejoin="round" filter="url(#clusterSoftShadow)"/>
        <path d="M 11 11 C 14 5 18 2 24 2" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round" fill="none" opacity="0.75"/>
      </g>

      <!-- 3. Main Forefront Cloud (100% scale) ~105px wide -->
      <g transform="translate(24, 28)">
        <path d="M 24 58 C 14 58 6 51 6 42 C 6 34 12 28.5 19.5 27.5 C 23 17 32.5 9.5 44 9.5 C 57 9.5 67.5 17.5 70 29.5 C 77.5 30.5 83 36.5 83 44 C 83 52.5 76 58 68.5 58 Z"
          fill="url(#mainCloudGrad)" stroke="#94a3b8" stroke-width="2.2" stroke-linejoin="round" filter="url(#clusterSoftShadow)"/>
        <path d="M 23 33 C 27 23 35 16 45 16" stroke="#ffffff" stroke-width="2" stroke-linecap="round" fill="none" opacity="0.9"/>
        <path d="M 49 17 C 58 19 64 25 66 33" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" fill="none" opacity="0.75"/>
      </g>
    </svg>`;
  }

  if (condType === "rain") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120" width="150" height="112" class="geo-weather-svg-shape">
      <defs>
        <linearGradient id="rainMainGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#94a3b8"/>
          <stop offset="60%" stop-color="#64748b"/>
          <stop offset="100%" stop-color="#475569"/>
        </linearGradient>
        <linearGradient id="rainMedGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#64748b"/>
          <stop offset="100%" stop-color="#334155"/>
        </linearGradient>
        <filter id="rainClusterShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="4" stdDeviation="4.5" flood-color="rgba(15,23,42,0.3)"/>
        </filter>
      </defs>

      <!-- 1. Medium Cloud (Left Offset) -->
      <g transform="translate(6, 12) rotate(-3 36 22)" opacity="0.92">
        <path d="M 18 36 C 10 36 4 30.5 4 23.5 C 4 17.5 9 13 15 12.5 C 18 4.5 25.5 0 34.5 0 C 44.5 0 52.5 6.5 54.5 16 C 60 16.5 64 21 64 26.5 C 64 33 59 36 53 36 Z"
          fill="url(#rainMedGrad)" stroke="#334155" stroke-width="1.8" stroke-linejoin="round" filter="url(#rainClusterShadow)"/>
        <!-- 2 subtle rain streaks from medium cloud -->
        <g stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round" class="geo-rain-streak" opacity="0.75">
          <line x1="18" y1="42" x2="12" y2="58" />
          <line x1="30" y1="42" x2="24" y2="58" />
        </g>
      </g>

      <!-- 2. Small Cloud (Right Offset) -->
      <g transform="translate(100, 6) rotate(4 24 16)" opacity="0.88">
        <path d="M 12 26 C 6.5 26 2 22 2 17 C 2 12.5 5.5 9.2 10 8.8 C 12 3 17.5 0 24 0 C 31 0 37 4.5 38.5 11.5 C 42.5 12 45 15.5 45 19.5 C 45 24 41.5 26 37 26 Z"
          fill="url(#rainMedGrad)" stroke="#334155" stroke-width="1.5" stroke-linejoin="round" filter="url(#rainClusterShadow)"/>
      </g>

      <!-- 3. Main Forefront Rain Cloud -->
      <g transform="translate(24, 26)">
        <path d="M 24 56 C 14 56 6 49 6 40 C 6 32 12 26.5 19.5 25.5 C 23 15 32.5 7.5 44 7.5 C 57 7.5 67.5 15.5 70 27.5 C 77.5 28.5 83 34.5 83 42 C 83 50.5 76 56 68.5 56 Z"
          fill="url(#rainMainGrad)" stroke="#334155" stroke-width="2.2" stroke-linejoin="round" filter="url(#rainClusterShadow)"/>
        <path d="M 23 31 C 27 21 35 14 45 14" stroke="#cbd5e1" stroke-width="1.8" stroke-linecap="round" fill="none" opacity="0.7"/>
        <!-- 5 Angled Rain Vector Streams -->
        <g stroke="#38bdf8" stroke-width="2.8" stroke-linecap="round" class="geo-rain-streak">
          <line x1="20" y1="64" x2="13" y2="86" />
          <line x1="32" y1="64" x2="25" y2="86" />
          <line x1="44" y1="64" x2="37" y2="86" />
          <line x1="56" y1="64" x2="49" y2="86" />
          <line x1="68" y1="64" x2="61" y2="86" />
        </g>
      </g>
    </svg>`;
  }

  if (condType === "storm") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120" width="150" height="112" class="geo-weather-svg-shape">
      <defs>
        <linearGradient id="stormMainGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#475569"/>
          <stop offset="60%" stop-color="#334155"/>
          <stop offset="100%" stop-color="#1e293b"/>
        </linearGradient>
        <linearGradient id="stormBackGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#334155"/>
          <stop offset="100%" stop-color="#0f172a"/>
        </linearGradient>
        <filter id="stormClusterShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="4" stdDeviation="4.5" flood-color="rgba(15,23,42,0.4)"/>
        </filter>
      </defs>

      <!-- 1. Medium Cloud (Left Offset) -->
      <g transform="translate(6, 12) rotate(-3 36 22)" opacity="0.92">
        <path d="M 18 36 C 10 36 4 30.5 4 23.5 C 4 17.5 9 13 15 12.5 C 18 4.5 25.5 0 34.5 0 C 44.5 0 52.5 6.5 54.5 16 C 60 16.5 64 21 64 26.5 C 64 33 59 36 53 36 Z"
          fill="url(#stormBackGrad)" stroke="#0f172a" stroke-width="1.8" stroke-linejoin="round" filter="url(#stormClusterShadow)"/>
      </g>

      <!-- 2. Small Cloud (Right Offset) -->
      <g transform="translate(100, 6) rotate(4 24 16)" opacity="0.88">
        <path d="M 12 26 C 6.5 26 2 22 2 17 C 2 12.5 5.5 9.2 10 8.8 C 12 3 17.5 0 24 0 C 31 0 37 4.5 38.5 11.5 C 42.5 12 45 15.5 45 19.5 C 45 24 41.5 26 37 26 Z"
          fill="url(#stormBackGrad)" stroke="#0f172a" stroke-width="1.5" stroke-linejoin="round" filter="url(#stormClusterShadow)"/>
      </g>

      <!-- 3. Main Forefront Storm Cloud -->
      <g transform="translate(24, 26)">
        <path d="M 24 56 C 14 56 6 49 6 40 C 6 32 12 26.5 19.5 25.5 C 23 15 32.5 7.5 44 7.5 C 57 7.5 67.5 15.5 70 27.5 C 77.5 28.5 83 34.5 83 42 C 83 50.5 76 56 68.5 56 Z"
          fill="url(#stormMainGrad)" stroke="#0f172a" stroke-width="2.2" stroke-linejoin="round" filter="url(#stormClusterShadow)"/>
        <!-- Crisp Lightning Vector Bolt -->
        <polygon points="42,34 30,54 43,54 36,78 58,48 46,48" fill="#facc15" stroke="#ca8a04" stroke-width="1.6" stroke-linejoin="round"/>
      </g>
    </svg>`;
  }

  if (condType === "sun") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="82" height="82" class="geo-weather-svg-shape">
      <defs>
        <radialGradient id="sunCoreGradLarge" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#fef08a"/>
          <stop offset="45%" stop-color="#f59e0b"/>
          <stop offset="100%" stop-color="#d97706"/>
        </radialGradient>
        <filter id="sunAuraFilterLarge" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="3" stdDeviation="5" flood-color="rgba(245,158,11,0.45)"/>
        </filter>
      </defs>
      <!-- 12 Clean Geometric Rays -->
      <g stroke="#d97706" stroke-width="3.4" stroke-linecap="round" opacity="0.95">
        <line x1="40" y1="5" x2="40" y2="13" />
        <line x1="40" y1="67" x2="40" y2="75" />
        <line x1="5" y1="40" x2="13" y2="40" />
        <line x1="67" y1="40" x2="75" y2="40" />
        <line x1="15.2" y1="15.2" x2="20.8" y2="20.8" />
        <line x1="59.2" y1="59.2" x2="64.8" y2="64.8" />
        <line x1="15.2" y1="64.8" x2="20.8" y2="59.2" />
        <line x1="59.2" y1="20.8" x2="64.8" y2="15.2" />
        <line x1="26.3" y1="8.8" x2="29.8" y2="16.1" />
        <line x1="50.2" y1="63.9" x2="53.7" y2="71.2" />
        <line x1="8.8" y1="50.2" x2="16.1" y2="53.7" />
        <line x1="63.9" y1="26.3" x2="71.2" y2="29.8" />
      </g>
      <circle cx="40" cy="40" r="19" fill="url(#sunCoreGradLarge)" stroke="#b45309" stroke-width="2.2" filter="url(#sunAuraFilterLarge)"/>
      <circle cx="40" cy="40" r="16.5" fill="none" stroke="#fffbeb" stroke-width="1.6" opacity="0.8"/>
    </svg>`;
  }

  if (condType === "moon") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 76 76" width="74" height="74" class="geo-weather-svg-shape">
      <defs>
        <linearGradient id="moonBodyGradLarge" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="70%" stop-color="#e2e8f0"/>
          <stop offset="100%" stop-color="#94a3b8"/>
        </linearGradient>
        <filter id="moonAuraFilterLarge" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="3" stdDeviation="4.5" flood-color="rgba(148,163,184,0.5)"/>
        </filter>
      </defs>
      <path d="M 48 14 C 31 14 18 27 18 42 C 18 57 31 65 48 65 C 37 60 30 50 30 42 C 30 31 37 19 48 14 Z"
        fill="url(#moonBodyGradLarge)" stroke="#64748b" stroke-width="2.4" stroke-linejoin="round" filter="url(#moonAuraFilterLarge)"/>
      <circle cx="58" cy="22" r="2.4" fill="#e2e8f0" stroke="#94a3b8" stroke-width="0.8"/>
      <circle cx="63" cy="41" r="1.8" fill="#e2e8f0" stroke="#94a3b8" stroke-width="0.8"/>
      <circle cx="54" cy="57" r="1.6" fill="#e2e8f0" stroke="#94a3b8" stroke-width="0.8"/>
    </svg>`;
  }

  if (condType === "wind") {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 64" width="88" height="62" class="geo-weather-svg-shape">
      <defs>
        <filter id="largeWindFilter" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="rgba(2,132,199,0.35)"/>
        </filter>
      </defs>
      <g stroke="#0284c7" stroke-width="3.4" stroke-linecap="round" fill="none" filter="url(#largeWindFilter)">
        <path d="M 8 16 L 52 16 C 60 16 66 9 59 4 C 52 -1 44 3 44 8" />
        <path d="M 16 32 L 68 32 C 78 32 82 25 75 19 C 68 13 60 18 60 23" />
        <path d="M 10 48 L 44 48 C 52 48 55 56 48 60 C 41 64 36 59 37 54" />
      </g>
    </svg>`;
  }

  // heat
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="82" height="82" class="geo-weather-svg-shape">
    <defs>
      <radialGradient id="heatCoreGradLarge" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fef08a"/>
        <stop offset="50%" stop-color="#f97316"/>
        <stop offset="100%" stop-color="#ef4444"/>
      </radialGradient>
      <filter id="heatAuraFilterLarge" x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="3" stdDeviation="5" flood-color="rgba(239,68,68,0.5)"/>
      </filter>
    </defs>
    <g stroke="#ea580c" stroke-width="3.4" stroke-linecap="round">
      <line x1="40" y1="5" x2="40" y2="13" />
      <line x1="40" y1="67" x2="40" y2="75" />
      <line x1="5" y1="40" x2="13" y2="40" />
      <line x1="67" y1="40" x2="75" y2="40" />
      <line x1="15.2" y1="15.2" x2="20.8" y2="20.8" />
      <line x1="59.2" y1="59.2" x2="64.8" y2="64.8" />
      <line x1="15.2" y1="64.8" x2="20.8" y2="59.2" />
      <line x1="59.2" y1="20.8" x2="64.8" y2="15.2" />
    </g>
    <circle cx="40" cy="40" r="20" fill="url(#heatCoreGradLarge)" stroke="#c2410c" stroke-width="2.2" filter="url(#heatAuraFilterLarge)"/>
    <circle cx="40" cy="40" r="17.5" fill="none" stroke="#fff7ed" stroke-width="1.6" opacity="0.8"/>
  </svg>`;
}

function getCloudShadowHtml(dx: number, dy: number): string {
  return `
    <div class="geo-cloud-shadow-root" style="--drift-x: ${dx.toFixed(1)}px; --drift-y: ${dy.toFixed(1)}px;">
      <svg class="geo-cloud-shadow-svg" viewBox="0 0 240 140" width="240" height="140">
        <defs>
          <radialGradient id="clusterShadowGrad" cx="48%" cy="50%" r="48%">
            <stop offset="0%" stop-color="rgba(30, 41, 59, 0.32)"/>
            <stop offset="50%" stop-color="rgba(30, 41, 59, 0.20)"/>
            <stop offset="80%" stop-color="rgba(51, 65, 85, 0.08)"/>
            <stop offset="100%" stop-color="rgba(51, 65, 85, 0)"/>
          </radialGradient>
          <filter id="clusterShadowBlur" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="7"/>
          </filter>
        </defs>
        <!-- Organic combined cluster shadow footprint covering soil and crop canopy -->
        <path d="M 45 76 C 24 76 12 60 18 45 C 24 28 54 18 80 23 C 104 10 152 14 176 30 C 204 26 232 42 226 68 C 226 90 204 108 176 104 C 145 118 92 115 70 100 C 55 102 45 96 45 76 Z"
          fill="url(#clusterShadowGrad)" filter="url(#clusterShadowBlur)"/>
      </svg>
    </div>
  `;
}

function getWeatherConditionType(
  condition = "",
  temp = 28,
  isDay = true
): "sun" | "moon" | "partly_cloudy" | "rain" | "storm" | "wind" | "heat" {
  const c = condition.toLowerCase();
  if (c.includes("thunder") || c.includes("storm") || c.includes("lightning")) return "storm";
  if (c.includes("rain") || c.includes("shower") || c.includes("drizzle") || c.includes("precip")) return "rain";
  if (c.includes("wind") || c.includes("breeze") || c.includes("gale")) return "wind";
  if (temp >= 36 || c.includes("heat")) return "heat";
  if (c.includes("cloud") || c.includes("overcast") || c.includes("fog")) return "partly_cloudy";
  return isDay ? "sun" : "moon";
}

function getAlertClass(
  condType: string,
  temp: number,
  rainfall: number,
  wind: number
): string {
  if (condType === "storm" || wind >= 35) return "alert-storm";
  if (condType === "rain" || rainfall > 0) return "alert-rain";
  if (condType === "heat" || temp >= 36) return "alert-heat";
  return "alert-normal";
}

function getGeoWeatherMarkerHtml(
  weather: CurrentWeather | null,
  plotId: string,
  isDay: boolean,
  driftX = 8,
  driftY = 6
): string {
  const currentTemp = weather ? Math.round(weather.temp) : 28;
  const condition = weather?.condition || (isDay ? "Clear Sky" : "Clear Night");
  const humidity = weather?.humidity ?? 64;
  const wind = weather?.wind ?? 12;
  const windDir = weather?.windDirection ?? 240;
  const compass = getWindCompass(windDir);
  const rainfall = weather?.rainfall ?? 0;
  const cloudCover = weather?.cloudCover ?? 40;
  const feelsLike = Math.round(currentTemp + (humidity > 60 ? 2 : 0));

  const condType = getWeatherConditionType(condition, currentTemp, isDay);
  const alertClass = getAlertClass(condType, currentTemp, rainfall, wind);
  const svgIcon = getVectorWeatherSvg(condType, false);
  const miniSvg = getVectorWeatherSvg(condType, true);

  return `
    <div class="geo-weather-root" id="geo-weather-${plotId}">
      <!-- Expanded State Compact Card -->
      <div class="geo-weather-expanded-card" onclick="event.stopPropagation()">
        <div class="geo-weather-card-top">
          <div class="geo-weather-card-temp-group">
            <span class="geo-weather-mascot-avatar" title="Field Status">
              <svg viewBox="0 0 100 100" width="22" height="22" fill="none" class="geo-weather-mascot-svg">
                <path d="M32 76C32 58 38 48 50 48C62 48 68 58 68 76C68 85 60 90 50 90C40 90 32 85 32 76Z" fill="#48BB78" stroke="#22543D" stroke-width="2.5" stroke-linejoin="round"/>
                <path d="M38 74C38 62 43 54 50 54C57 54 62 62 62 74C62 82 56 86 50 86C44 86 38 82 38 74Z" fill="#68D391" opacity="0.85"/>
                <path d="M50 48C42 42 33 40 24 45C22 36 29 27 42 30C47 31 49 40 50 48Z" fill="#38A169" stroke="#22543D" stroke-width="2.5" stroke-linejoin="round"/>
                <path d="M50 48C58 42 67 40 76 45C78 36 71 27 58 30C53 31 51 40 50 48Z" fill="#48BB78" stroke="#22543D" stroke-width="2.5" stroke-linejoin="round"/>
                <path d="M50 48C49 38 48 30 50 24" stroke="#22543D" stroke-width="2" stroke-linecap="round"/>
                <circle cx="41" cy="71" r="3.5" fill="#F6AD55" opacity="0.65"/>
                <circle cx="59" cy="71" r="3.5" fill="#F6AD55" opacity="0.65"/>
                <circle cx="43" cy="65" r="3" fill="#1A202C"/>
                <circle cx="44.2" cy="64" r="1.1" fill="#FFFFFF"/>
                <circle cx="57" cy="65" r="3" fill="#1A202C"/>
                <circle cx="58.2" cy="64" r="1.1" fill="#FFFFFF"/>
                <path d="M47 72Q50 76 53 72" stroke="#1A202C" stroke-width="2.2" stroke-linecap="round"/>
                <path d="M33 75Q28 78 30 82" stroke="#22543D" stroke-width="2.5" stroke-linecap="round"/>
                <path d="M67 75Q72 78 70 82" stroke="#22543D" stroke-width="2.5" stroke-linecap="round"/>
              </svg>
            </span>
            <span class="geo-weather-card-temp">${currentTemp}°C</span>
          </div>
          <span class="geo-weather-card-condition">${condition}</span>
        </div>
        <div class="geo-weather-card-details">
          <div class="geo-weather-stat-row">
            <span>Feels like</span>
            <strong>${feelsLike}°C</strong>
          </div>
          <div class="geo-weather-stat-row">
            <span>Humidity</span>
            <strong>${humidity}%</strong>
          </div>
          <div class="geo-weather-stat-row">
            <span>Wind</span>
            <strong>${wind} km/h · ${compass} (${windDir}°)</strong>
          </div>
          ${cloudCover > 0 ? `
          <div class="geo-weather-stat-row">
            <span>Cloud cover</span>
            <strong>${cloudCover}%</strong>
          </div>` : ""}
          ${rainfall > 0 ? `
          <div class="geo-weather-stat-row">
            <span>Rainfall</span>
            <strong>${rainfall} mm</strong>
          </div>` : ""}
        </div>
      </div>

      <!-- Pure Atmospheric Vector Shape (Layer 3) with Real Wind Drift (No Background Circle) -->
      <div class="geo-weather-atmospheric-body" style="--drift-x: ${driftX.toFixed(1)}px; --drift-y: ${driftY.toFixed(1)}px;">
        <button type="button" class="geo-weather-trigger-btn ${alertClass}" aria-label="${condition}">
          ${svgIcon}
        </button>
      </div>
    </div>
  `;
}

// ── Native Vector Canvas Drawing Routines (100% Synchronous, Zero Async Errors) ──
function drawVectorPlantDirect(
  ctx: CanvasRenderingContext2D,
  cropType: string
) {
  ctx.save();

  if (cropType === "maize") {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -38);
    ctx.strokeStyle = "#d69e2e";
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.stroke();

    ctx.fillStyle = "#48bb78";
    ctx.strokeStyle = "#276749";
    ctx.lineWidth = 1.2;

    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.quadraticCurveTo(-15, -16, -21, -28);
    ctx.quadraticCurveTo(-9, -26, 0, -12);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.quadraticCurveTo(15, -16, 21, -28);
    ctx.quadraticCurveTo(9, -26, 0, -12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#38a169";
    ctx.strokeStyle = "#22543d";

    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.quadraticCurveTo(-13, -30, -19, -42);
    ctx.quadraticCurveTo(-7, -38, 0, -24);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.quadraticCurveTo(13, -30, 19, -42);
    ctx.quadraticCurveTo(7, -38, 0, -24);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, -38); ctx.lineTo(-4, -46);
    ctx.moveTo(0, -38); ctx.lineTo(0, -48);
    ctx.moveTo(0, -38); ctx.lineTo(4, -46);
    ctx.strokeStyle = "#ecc94b";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(0, -24, 3.5, 7, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#ecc94b";
    ctx.fill();
    ctx.strokeStyle = "#b7791f";
    ctx.stroke();
  } else if (cropType === "wheat") {
    ctx.strokeStyle = "#d69e2e";
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-1, -22, 0, -44);
    ctx.stroke();

    ctx.strokeStyle = "#b7791f";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-9, -18, -11, -36);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(9, -18, 11, -36);
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(0, -40, 4.5, 10, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#f6e05e";
    ctx.fill();
    ctx.strokeStyle = "#d69e2e";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.strokeStyle = "#b7791f";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -44); ctx.lineTo(-4, -50);
    ctx.moveTo(0, -44); ctx.lineTo(4, -50);
    ctx.moveTo(0, -38); ctx.lineTo(-8, -44);
    ctx.moveTo(0, -38); ctx.lineTo(8, -44);
    ctx.stroke();

    ctx.save();
    ctx.translate(-11, -34);
    ctx.rotate(-0.25);
    ctx.beginPath();
    ctx.ellipse(0, 0, 3.5, 7.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#f6e05e";
    ctx.fill();
    ctx.strokeStyle = "#d69e2e";
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(11, -34);
    ctx.rotate(0.25);
    ctx.beginPath();
    ctx.ellipse(0, 0, 3.5, 7.5, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#f6e05e";
    ctx.fill();
    ctx.strokeStyle = "#d69e2e";
    ctx.stroke();
    ctx.restore();
  } else if (cropType === "cotton") {
    ctx.strokeStyle = "#4a3e33";
    ctx.lineWidth = 2.6;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -28);
    ctx.moveTo(0, -16);
    ctx.quadraticCurveTo(-11, -20, -17, -30);
    ctx.moveTo(0, -22);
    ctx.quadraticCurveTo(11, -26, 17, -34);
    ctx.stroke();

    const drawBoll = (bx: number, by: number, r: number) => {
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.strokeStyle = "#cbd5e0";
      ctx.lineWidth = 1.3;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(bx, by + r * 0.9);
      ctx.lineTo(bx - 3, by + r * 0.4);
      ctx.lineTo(bx, by + r * 0.2);
      ctx.lineTo(bx + 3, by + r * 0.4);
      ctx.closePath();
      ctx.fillStyle = "#48bb78";
      ctx.fill();
    };

    drawBoll(0, -32, 6.2);
    drawBoll(-17, -30, 5.2);
    drawBoll(17, -34, 5.5);
    drawBoll(-9, -42, 4.8);
    drawBoll(9, -42, 4.8);
  } else if (cropType === "sugarcane") {
    ctx.strokeStyle = "#285e61";
    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.lineTo(-5, -44);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(-5, -14, 2.2, 0, Math.PI * 2);
    ctx.arc(-5, -28, 2.2, 0, Math.PI * 2);
    ctx.fillStyle = "#16342e";
    ctx.fill();

    ctx.strokeStyle = "#234e52";
    ctx.beginPath();
    ctx.moveTo(5, 0);
    ctx.lineTo(5, -40);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(5, -12, 2.2, 0, Math.PI * 2);
    ctx.arc(5, -26, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#48bb78";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-5, -44);
    ctx.quadraticCurveTo(-15, -52, -23, -54);
    ctx.moveTo(5, -40);
    ctx.quadraticCurveTo(15, -48, 23, -52);
    ctx.stroke();

    ctx.strokeStyle = "#38a169";
    ctx.beginPath();
    ctx.moveTo(-5, -44);
    ctx.quadraticCurveTo(-3, -54, -1, -56);
    ctx.moveTo(5, -40);
    ctx.quadraticCurveTo(1, -50, 0, -54);
    ctx.stroke();
  } else if (cropType === "rice" || cropType === "paddy") {
    ctx.strokeStyle = "#48bb78";
    ctx.lineWidth = 2.8;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.quadraticCurveTo(-10, -18, -22, -30);
    ctx.moveTo(0, 0); ctx.quadraticCurveTo(10, -18, 22, -30);
    ctx.moveTo(0, 0); ctx.quadraticCurveTo(0, -26, 0, -44);
    ctx.stroke();

    ctx.strokeStyle = "#38a169";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.quadraticCurveTo(-6, -24, -14, -40);
    ctx.moveTo(0, 0); ctx.quadraticCurveTo(6, -24, 14, -40);
    ctx.stroke();

    ctx.strokeStyle = "#ecc94b";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -34); ctx.quadraticCurveTo(-4, -42, -8, -38);
    ctx.moveTo(0, -32); ctx.quadraticCurveTo(4, -40, 8, -36);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = "#173021";
    ctx.fill();
  } else if (cropType === "legumes") {
    // Legume / Soybean: Trifoliate broad green leaves with legume pods
    ctx.strokeStyle = "#2b6cb0";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -22);
    ctx.stroke();

    // Central leaf
    ctx.beginPath();
    ctx.ellipse(0, -32, 7, 10, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#38a169";
    ctx.fill();
    ctx.strokeStyle = "#22543d";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Left leaf
    ctx.save();
    ctx.translate(-10, -26);
    ctx.rotate(-0.5);
    ctx.beginPath();
    ctx.ellipse(0, 0, 6, 9, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#48bb78";
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Right leaf
    ctx.save();
    ctx.translate(10, -26);
    ctx.rotate(0.5);
    ctx.beginPath();
    ctx.ellipse(0, 0, 6, 9, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#48bb78";
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Hanging pods
    ctx.strokeStyle = "#68d391";
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, -18); ctx.quadraticCurveTo(-6, -10, -8, -4);
    ctx.moveTo(0, -16); ctx.quadraticCurveTo(6, -8, 8, -2);
    ctx.stroke();
  } else if (cropType === "oilseeds") {
    // Mustard / Sunflower / Oilseeds: Golden yellow flower canopy
    ctx.strokeStyle = "#276749";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -32);
    ctx.stroke();

    // Side stems
    ctx.beginPath();
    ctx.moveTo(0, -16); ctx.lineTo(-10, -28);
    ctx.moveTo(0, -18); ctx.lineTo(10, -30);
    ctx.stroke();

    // Yellow flower clusters
    const drawYellowCluster = (cx: number, cy: number, r: number) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = "#ecc94b";
      ctx.fill();
      ctx.strokeStyle = "#d69e2e";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.4, 0, Math.PI * 2);
      ctx.fillStyle = "#b7791f";
      ctx.fill();
    };

    drawYellowCluster(0, -36, 6.5);
    drawYellowCluster(-10, -28, 4.5);
    drawYellowCluster(10, -30, 4.5);
  } else if (cropType === "vegetables") {
    // Vegetables / Horticulture: Layered garden canopy
    ctx.beginPath();
    ctx.ellipse(0, -18, 16, 11, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#48bb78";
    ctx.fill();
    ctx.strokeStyle = "#22543d";
    ctx.lineWidth = 1.3;
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(0, -22, 11, 8, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#68d391";
    ctx.fill();
    ctx.strokeStyle = "#276749";
    ctx.lineWidth = 1.1;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, -24, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = "#9ae6b4";
    ctx.fill();
  } else if (cropType === "fruits") {
    // Orchard tree / Fruit canopy
    ctx.strokeStyle = "#744210";
    ctx.lineWidth = 3.8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -22);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, -32, 14, 0, Math.PI * 2);
    ctx.fillStyle = "#38a169";
    ctx.fill();
    ctx.strokeStyle = "#22543d";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Fruit nodes
    ctx.beginPath();
    ctx.arc(-5, -34, 3, 0, Math.PI * 2);
    ctx.arc(5, -30, 3, 0, Math.PI * 2);
    ctx.arc(0, -24, 3, 0, Math.PI * 2);
    ctx.fillStyle = "#f56565";
    ctx.fill();
  } else if (cropType === "fallow") {
    // Fallow land / tilled soil ridges
    ctx.strokeStyle = "#718096";
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-14, -6); ctx.lineTo(14, -6);
    ctx.moveTo(-10, -14); ctx.lineTo(10, -14);
    ctx.moveTo(-6, -22); ctx.lineTo(6, -22);
    ctx.stroke();
  } else {
    // Neutral lush agricultural vegetation
    ctx.beginPath();
    ctx.ellipse(0, -18, 16, 11, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#38a169";
    ctx.fill();
    ctx.strokeStyle = "#1c452e";
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(0, -20, 11, 8, 0, 0, Math.PI * 2);
    ctx.fillStyle = "#48bb78";
    ctx.fill();
    ctx.strokeStyle = "#22543d";
    ctx.lineWidth = 1.1;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, -22, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = "#9ae6b4";
    ctx.fill();
  }

  ctx.restore();
}

// ── Pre-rendered Hardware Offscreen Canvas Sprites ──
const offscreenSpriteCache = new Map<string, HTMLCanvasElement>();

function getOffscreenCropSprite(cropType: string): HTMLCanvasElement {
  if (offscreenSpriteCache.has(cropType)) {
    return offscreenSpriteCache.get(cropType)!;
  }

  const offscreen = document.createElement("canvas");
  offscreen.width = 96;
  offscreen.height = 96;
  const offCtx = offscreen.getContext("2d");

  if (offCtx) {
    offCtx.save();
    offCtx.scale(1.5, 1.5);
    offCtx.translate(32, 56);
    offCtx.shadowColor = "rgba(0, 0, 0, 0.35)";
    offCtx.shadowBlur = 3;
    offCtx.shadowOffsetY = 2;
    drawVectorPlantDirect(offCtx, cropType);
    offCtx.restore();
  }

  offscreenSpriteCache.set(cropType, offscreen);
  return offscreen;
}

// Distance from point to line segment
function distToSegmentSquared(p: [number, number], v: [number, number], w: [number, number]): number {
  const l2 = (v[0] - w[0]) ** 2 + (v[1] - w[1]) ** 2;
  if (l2 === 0) return (p[0] - v[0]) ** 2 + (p[1] - v[1]) ** 2;
  let t = ((p[0] - v[0]) * (w[0] - v[0]) + (p[1] - v[1]) * (w[1] - v[1])) / l2;
  t = Math.max(0, Math.min(1, t));
  return (p[0] - (v[0] + t * (w[0] - v[0]))) ** 2 + (p[1] - (v[1] + t * (w[1] - v[1]))) ** 2;
}

// Strict point-in-polygon test with safety margin accounting for plant footprint
function isPointSafelyInsidePolygon(
  point: [number, number],
  polygon: [number, number][],
  safetyMarginLat: number,
  safetyMarginLng: number
): boolean {
  const x = point[0];
  const y = point[1];

  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i][0];
    const yi = polygon[i][1];
    const xj = polygon[j][0];
    const yj = polygon[j][1];

    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }

  if (!inside) return false;

  const marginSq = (safetyMarginLat ** 2 + safetyMarginLng ** 2) / 2;
  for (let i = 0; i < polygon.length; i++) {
    const p1 = polygon[i];
    const p2 = polygon[(i + 1) % polygon.length];
    const dSq = distToSegmentSquared(point, p1, p2);
    if (dSq < marginSq) {
      return false;
    }
  }

  return true;
}

// Multi-Vertex Rounded Organic Soil Blob Generator
function createOrganicRoundedBlob(
  centerLat: number,
  centerLng: number,
  rLat: number,
  rLng: number,
  rng: () => number
): [number, number][] {
  const points: [number, number][] = [];
  const numVerts = 8;
  for (let v = 0; v < numVerts; v++) {
    const angle = (v / numVerts) * Math.PI * 2;
    const rVar = 0.78 + (Math.sin(angle * 3 + rng() * 1.5) * 0.16 + (rng() - 0.5) * 0.14);
    const lat = centerLat + Math.sin(angle) * rLat * rVar;
    const lng = centerLng + Math.cos(angle) * rLng * rVar;
    points.push([lat, lng]);
  }
  return points;
}

// Small, Minimal, High-Visibility Organic Rounded Earth Fragments Tight to Field Boundary (5–15px)
interface OrganicBlendPatch {
  poly: [number, number][];
  color: string;
  opacity: number;
}

function generateOrganicRoundedBlendPatches(
  coords: [number, number][],
  plotId: string
): OrganicBlendPatch[] {
  if (coords.length < 3) return [];

  const rng = mulberry32(stringToSeed(plotId) + 555);
  const patches: OrganicBlendPatch[] = [];

  const warmEarthColors = ["#D6C394", "#CBB887", "#C7B382", "#DECDB0"];

  for (let i = 0; i < coords.length; i++) {
    const p1 = coords[i];
    const p2 = coords[(i + 1) % coords.length];

    const dLat = p2[0] - p1[0];
    const dLng = p2[1] - p1[1];
    const normalLat = -dLng;
    const normalLng = dLat;
    const len = Math.sqrt(normalLat * normalLat + normalLng * normalLng) || 1;

    const nUnitLat = normalLat / len;
    const nUnitLng = normalLng / len;

    const fragmentCount = 1 + (rng() > 0.4 ? 1 : 0);
    for (let k = 0; k < fragmentCount; k++) {
      const t = (k + 0.35 + (rng() - 0.5) * 0.4) / (fragmentCount + 0.5);
      const baseLat = p1[0] + t * dLat;
      const baseLng = p1[1] + t * dLng;

      const outDist = 0.00004 + rng() * 0.00005;
      const cLat = baseLat + nUnitLat * outDist;
      const cLng = baseLng + nUnitLng * outDist;

      const rLat = 0.00008 + rng() * 0.00006;
      const rLng = 0.00008 + rng() * 0.00006;

      const blob = createOrganicRoundedBlob(cLat, cLng, rLat, rLng, rng);
      const color = warmEarthColors[Math.floor(rng() * warmEarthColors.length)];
      const opacity = 0.58 + rng() * 0.20;

      patches.push({ poly: blob, color, opacity });
    }
  }

  return patches;
}

// Deterministic Geo-Locked Plant Instance Structure
interface CachedPlantInstance {
  lat: number;
  lng: number;
  scale: number;
  rot: number;
  minZoom: number;
}

// Deterministic Geo-Locked Soil Texture Fleck
interface CachedSoilFleck {
  lat: number;
  lng: number;
  length: number;
  angle: number;
  color: string;
  opacity: number;
}

interface FieldCachedPlotData {
  theme: ReturnType<typeof getCropTheme>;
  bounds: any;
  coordsHash?: string;
  instances: CachedPlantInstance[];
  soilFlecks: CachedSoilFleck[];
}

function generateFieldPlotData(
  coords: [number, number][],
  plotId: string,
  theme: ReturnType<typeof getCropTheme>,
  bounds: any
): FieldCachedPlotData {
  const coordsHash = coords.map((c) => `${c[0].toFixed(6)},${c[1].toFixed(6)}`).join(";");

  if (coords.length < 3) {
    return { theme, bounds, coordsHash, instances: [], soilFlecks: [] };
  }

  const lats = coords.map((c) => c[0]);
  const lngs = coords.map((c) => c[1]);
  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);

  const latSpan = maxLat - minLat || 0.0001;
  const lngSpan = maxLng - minLng || 0.0001;

  const safetyMarginLat = latSpan * 0.055;
  const safetyMarginLng = lngSpan * 0.055;

  const rng = mulberry32(stringToSeed(plotId));
  const instances: CachedPlantInstance[] = [];
  const soilFlecks: CachedSoilFleck[] = [];

  const gridRows = 16;
  const gridCols = 16;
  const dLat = latSpan / gridRows;
  const dLng = lngSpan / gridCols;

  const candidatePool: { pt: [number, number]; order: number }[] = [];

  for (let r = 0; r < gridRows; r++) {
    for (let c = 0; c < gridCols; c++) {
      const jLat = (rng() * 0.76 + 0.12) * dLat;
      const jLng = (rng() * 0.76 + 0.12) * dLng;

      const pLat = minLat + r * dLat + jLat;
      const pLng = minLng + c * dLng + jLng;
      const pt: [number, number] = [pLat, pLng];

      if (isPointSafelyInsidePolygon(pt, coords, safetyMarginLat, safetyMarginLng)) {
        candidatePool.push({ pt, order: rng() });
      }

      // Soil texture flecks inside field
      if (rng() > 0.6 && isPointSafelyInsidePolygon(pt, coords, safetyMarginLat * 0.5, safetyMarginLng * 0.5)) {
        soilFlecks.push({
          lat: pLat,
          lng: pLng,
          length: 6 + rng() * 12,
          angle: (rng() - 0.5) * 0.4,
          color: rng() > 0.5 ? "#BFAB77" : "#DECDB0",
          opacity: 0.25 + rng() * 0.2,
        });
      }
    }
  }

  candidatePool.sort((a, b) => a.order - b.order);

  const total = candidatePool.length;
  candidatePool.forEach(({ pt }, idx) => {
    const scale = 0.88 + rng() * 0.24;
    const rot = (rng() * 32 - 16) * (Math.PI / 180);

    let minZoom = 13;
    const ratio = idx / Math.max(1, total);

    if (ratio < 0.25) {
      minZoom = 13;
    } else if (ratio < 0.55) {
      minZoom = 14;
    } else if (ratio < 0.80) {
      minZoom = 15;
    } else {
      minZoom = 16;
    }

    instances.push({ lat: pt[0], lng: pt[1], scale, rot, minZoom });
  });

  return { theme, bounds, coordsHash, instances, soilFlecks };
}

export default function FlatMap({
  field,
  allPlots,
  onOpenManageFields,
  onSelectPlot,
  onMenuToggle,
  isDrawingMode,
  drawnPoints,
  onMapClickAddPoint,
  onUpdatePoint,
  onInsertPoint,
  mapInstanceHookRef,
  onOpenAccount,
  farmerInitials,
  isChatOpen = false,
  onChatToggle,
}: FlatMapProps) {
  const router = useRouter();
  const { t, formatNumber } = useLanguage();

  const getFieldCenter = useCallback(() => {
    if (field?.raw?.boundary?.coordinates?.[0]?.[0]) {
      const coords = field.raw.boundary.coordinates[0];
      const lngs = coords.map((c) => c[0]);
      const lats = coords.map((c) => c[1]);
      const centerLat = (Math.min(...lats) + Math.max(...lats)) / 2;
      const centerLng = (Math.min(...lngs) + Math.max(...lngs)) / 2;
      return [centerLat, centerLng] as [number, number];
    }
    return [28.9845, 77.7064] as [number, number];
  }, [field]);

  const activeFieldCoords = getFieldCenter();
  const { current: liveWeather } = useWeather(activeFieldCoords[0], activeFieldCoords[1]);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const LRef = useRef<any>(null);
  const layersRef = useRef<{ satellite?: any; osm?: any }>({});
  const blendLayerGroupRef = useRef<any>(null);
  const polygonGroupRef = useRef<any>(null);
  const farZoomIconLayerGroupRef = useRef<any>(null);
  const drawingLayerGroupRef = useRef<any>(null);

  // Cache deterministic plot geometry & plant instances
  const cachedPlotsDataRef = useRef<Map<string, FieldCachedPlotData>>(new Map());

  const selectedFieldIdRef = useRef<string | null>(field?.id || null);
  useEffect(() => {
    selectedFieldIdRef.current = field?.id || null;
  }, [field]);

  const [mapReady, setMapReady] = useState(false);
  const [mode, setMode] = useState<LayerMode>("osm");
  const [fieldSwitcherOpen, setFieldSwitcherOpen] = useState(false);

  const [motionBlur, setMotionBlur] = useState<{
    active: boolean;
    angle: number;
  }>({
    active: false,
    angle: 0,
  });

  const prevCoordsRef = useRef<[number, number]>([28.9845, 77.7064]);
  const prevFieldIdRef = useRef<string | null>(null);
  const flightTimerRef = useRef<NodeJS.Timeout | null>(null);

  const livePointsRef = useRef<[number, number][]>(drawnPoints);
  useEffect(() => {
    livePointsRef.current = drawnPoints;
  }, [drawnPoints]);

  // ── Topmost Environmental Weather Layer Refs (Strictly Above Crop Canvas) ──
  const weatherOverlayContainerRef = useRef<HTMLDivElement>(null);
  const weatherAnchorRef = useRef<HTMLDivElement>(null);
  const liveWeatherRef = useRef(liveWeather);
  const activeFieldCoordsRef = useRef(activeFieldCoords);




  // ── Direct 100% Geo-Locked Canvas Render (Zero Drift, Zero Corner Jump) ──
  const renderCanvasDirect = useCallback(() => {
    const map = mapInstanceRef.current;
    const canvas = canvasRef.current;
    if (!map || !canvas) return;

    // Synchronize canvas resolution to map container
    const size = map.getSize();
    if (canvas.width !== size.x || canvas.height !== size.y) {
      canvas.width = size.x;
      canvas.height = size.y;
    }

    // ── Synchronize Topmost Environmental Weather Overlay (Layer 3 Above Crops) ──
    if (weatherAnchorRef.current && activeFieldCoordsRef.current) {
      const [lat, lng] = activeFieldCoordsRef.current;
      const windDeg = liveWeatherRef.current?.windDirection ?? 240;
      const windRad = (windDeg * Math.PI) / 180;
      const dxDownwind = Math.sin(windRad);
      const dyDownwind = -Math.cos(windRad);
      const cloudLat = lat + 0.0006 - dyDownwind * 0.0002;
      const cloudLng = lng - dxDownwind * 0.0003;
      const pt = map.latLngToContainerPoint([cloudLat, cloudLng]);
      weatherAnchorRef.current.style.transform = `translate3d(${Math.round(pt.x)}px, ${Math.round(pt.y)}px, 0) translate(-50%, -50%)`;
      const currentZoomLevel = map.getZoom();
      weatherAnchorRef.current.style.display = currentZoomLevel < 12 ? "none" : "flex";
    }

    const currentZoom = map.getZoom();

    // Smooth Zoom Opacity Curve (Continuous blend 11.0 to 14.5)
    let zoomAlpha = 1.0;
    if (currentZoom <= 11.0) {
      zoomAlpha = 0.0;
    } else if (currentZoom <= 14.5) {
      zoomAlpha = Math.max(0.0, Math.min(1.0, (currentZoom - 11.0) / (14.5 - 11.0)));
    } else {
      zoomAlpha = 1.0;
    }

    const showDetailedCrops = zoomAlpha > 0.01;
    const showFarCropMarker = zoomAlpha < 0.45;

    const blendGroup = blendLayerGroupRef.current;
    const polyGroup = polygonGroupRef.current;
    const farIconsGroup = farZoomIconLayerGroupRef.current;

    if (showFarCropMarker) {
      if (farIconsGroup && !map.hasLayer(farIconsGroup)) map.addLayer(farIconsGroup);
    } else {
      if (farIconsGroup && map.hasLayer(farIconsGroup)) map.removeLayer(farIconsGroup);
    }

    if (blendGroup && !map.hasLayer(blendGroup)) map.addLayer(blendGroup);
    if (polyGroup && !map.hasLayer(polyGroup)) map.addLayer(polyGroup);

    const ctx = canvas?.getContext?.("2d");
    if (!ctx || !canvas) return;

    ctx.clearRect(0, 0, canvas.width || 0, canvas.height || 0);

    if (!showDetailedCrops) return;

    const mapBounds = map.getBounds();
    const currentSelectedId = selectedFieldIdRef.current;

    // Viewport Frustum Culling
    cachedPlotsDataRef.current.forEach((plotData, plotId) => {
      if (!mapBounds.intersects(plotData.bounds)) return;

      const isCurrent = currentSelectedId === plotId;
      const cropType = plotData.theme.type;
      const offscreenSprite = getOffscreenCropSprite(cropType);

      ctx.save();
      const baseAlpha = (isCurrent ? 1.0 : 0.82) * zoomAlpha;

      // 1. Draw Geo-Locked Soil Texture Flecks
      const flecks = plotData.soilFlecks;
      if (flecks && flecks.length > 0) {
        for (let f = 0; f < flecks.length; f++) {
          const fl = flecks[f];
          const fPt = map.latLngToContainerPoint([fl.lat, fl.lng]);
          ctx.save();
          ctx.translate(fPt.x, fPt.y);
          ctx.rotate(fl.angle);
          ctx.beginPath();
          ctx.moveTo(-fl.length / 2, 0);
          ctx.lineTo(fl.length / 2, 0);
          ctx.strokeStyle = fl.color;
          ctx.lineWidth = 1.4;
          ctx.globalAlpha = baseAlpha * fl.opacity;
          ctx.stroke();
          ctx.restore();
        }
      }

      // 2. Double-Buffered Plant Zoom Handoff (Continuous Smooth Opacity Cross-Fade)
      const instances = plotData.instances;
      const total = instances.length;

      for (let i = 0; i < total; i++) {
        const inst = instances[i];
        if (!inst || typeof inst.lat !== "number" || typeof inst.lng !== "number") continue;

        // Smooth continuous zoom threshold fade
        const zoomThreshold = inst.minZoom - 1.2;
        if (currentZoom < zoomThreshold) continue;

        const plantHandoffAlpha = Math.min(1.0, Math.max(0.0, (currentZoom - zoomThreshold) / 0.8));
        const finalPlantAlpha = baseAlpha * plantHandoffAlpha;

        if (finalPlantAlpha <= 0.01) continue;

        // ── 100% GEO-LOCKED: Exact geographic projection directly from current camera state ──
        const pt = map.latLngToContainerPoint([inst.lat, inst.lng]);
        const w = 48 * inst.scale;
        const h = 48 * inst.scale;

        ctx.save();
        ctx.globalAlpha = finalPlantAlpha;
        ctx.translate(pt.x, pt.y);
        if (inst.rot !== 0) {
          ctx.rotate(inst.rot);
        }

        if (offscreenSprite && offscreenSprite.width > 0) {
          ctx.drawImage(offscreenSprite, -w / 2, -h + 2, w, h);
        } else {
          drawVectorPlantDirect(ctx, cropType);
        }

        ctx.restore();
      }

      ctx.restore();
    });
  }, []);

  // ── Synchronize Topmost Environmental Weather Layer Content ──
  useEffect(() => {
    liveWeatherRef.current = liveWeather;
    activeFieldCoordsRef.current = activeFieldCoords;

    if (weatherAnchorRef.current) {
      const windDeg = liveWeather?.windDirection ?? 240;
      const windRad = (windDeg * Math.PI) / 180;
      const dxDownwind = Math.sin(windRad);
      const dyDownwind = -Math.cos(windRad);
      const driftX = dxDownwind * 14;
      const driftY = dyDownwind * 10;

      const hour = new Date().getHours();
      const isDay = hour >= 6 && hour < 19;

      weatherAnchorRef.current.innerHTML = getGeoWeatherMarkerHtml(
        liveWeather,
        field?.id || "default",
        liveWeather?.isDay ?? isDay,
        driftX,
        driftY
      );

      const triggerBtn = weatherAnchorRef.current.querySelector(".geo-weather-trigger-btn");
      if (triggerBtn) {
        triggerBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          const rootEl = weatherAnchorRef.current?.querySelector(".geo-weather-root");
          rootEl?.classList.toggle("is-expanded");
        });
      }
    }

    renderCanvasDirect();
  }, [liveWeather, field, activeFieldCoords, renderCanvasDirect]);

  // 1. Initialize Leaflet Map & Attach Synchronous Listeners
  useEffect(() => {
    if (typeof window === "undefined" || !mapContainerRef.current) return;

    let isMounted = true;

    import("leaflet").then((L) => {
      if (!isMounted || !mapContainerRef.current) return;

      // Safe patch for Leaflet DomUtil to prevent _leaflet_pos on detached/animating elements
      if (L.DomUtil && !(L.DomUtil as any)._posPatched) {
        (L.DomUtil as any)._posPatched = true;
        const origGetPos = L.DomUtil.getPosition;
        L.DomUtil.getPosition = function (el: any) {
          if (!el) return new L.Point(0, 0);
          try {
            return origGetPos.call(L.DomUtil, el);
          } catch {
            return new L.Point(0, 0);
          }
        };

        const origSetPos = L.DomUtil.setPosition;
        L.DomUtil.setPosition = function (el: any, point: any) {
          if (!el) return;
          try {
            origSetPos.call(L.DomUtil, el, point);
          } catch {
            // ignore
          }
        };
      }

      LRef.current = L;

      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.off();
          mapInstanceRef.current.remove();
        } catch {
          // ignore
        }
        mapInstanceRef.current = null;
      }

      if (mapContainerRef.current && (mapContainerRef.current as any)._leaflet_id) {
        delete (mapContainerRef.current as any)._leaflet_id;
      }

      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      const center = getFieldCenter();
      const map = L.map(mapContainerRef.current, {
        center,
        zoom: 15,
        zoomControl: false,
        attributionControl: false,
        preferCanvas: true,
      });

      // ── Custom Leaflet Panes for Pristine Layer Stacking ──
      const shadowPane = map.createPane("cloudShadowPane");
      shadowPane.style.zIndex = "390";
      shadowPane.style.pointerEvents = "none";

      const weatherPane = map.createPane("weatherPane");
      weatherPane.style.zIndex = "680";

      // Mount the Crop & Soil Canvas inside the Leaflet container at zIndex: 410 (under weatherPane zIndex: 680)
      if (canvasRef.current && mapContainerRef.current) {
        canvasRef.current.style.zIndex = "410";
        if (!mapContainerRef.current.contains(canvasRef.current)) {
          mapContainerRef.current.appendChild(canvasRef.current);
        }
      }

      const osmLayer = L.tileLayer(
        "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
          maxZoom: 19,
          attribution: "&copy; OpenStreetMap contributors",
        }
      );

      const satelliteLayer = L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        {
          maxZoom: 19,
          attribution: "Esri Satellite",
        }
      );

      layersRef.current = {
        osm: osmLayer,
        satellite: satelliteLayer,
      };

      osmLayer.addTo(map);

      // Lightweight Vector Layer Groups
      const blendGroup = L.layerGroup().addTo(map);
      const polyGroup = L.layerGroup().addTo(map);
      const farIconsGroup = L.layerGroup();
      const drawingGroup = L.layerGroup().addTo(map);


      blendLayerGroupRef.current = blendGroup;
      polygonGroupRef.current = polyGroup;
      farZoomIconLayerGroupRef.current = farIconsGroup;
      drawingLayerGroupRef.current = drawingGroup;

      mapInstanceRef.current = map;
      if (mapInstanceHookRef) {
        mapInstanceHookRef.current = map;
      }

      // Synchronously update canvas on every map transformation event
      map.on("move", renderCanvasDirect);
      map.on("zoom", renderCanvasDirect);
      map.on("viewreset", renderCanvasDirect);
      map.on("resize", renderCanvasDirect);

      // Collapse any open weather card on map background click (Requirement #6)
      map.on("click", () => {
        if (typeof document !== "undefined") {
          document.querySelectorAll(".geo-weather-root.is-expanded").forEach((el) => {
            el.classList.remove("is-expanded");
          });
        }
      });

      setMapReady(true);
      map.invalidateSize();
    });

    const handleResize = () => {
      mapInstanceRef.current?.invalidateSize();
      renderCanvasDirect();
    };
    window.addEventListener("resize", handleResize);

    return () => {
      isMounted = false;
      setMapReady(false);
      window.removeEventListener("resize", handleResize);
      if (flightTimerRef.current) clearTimeout(flightTimerRef.current);
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [renderCanvasDirect]);

  // 2. Toggle OSM vs Satellite Layer
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layers = layersRef.current;
    if (!mapReady || !map || !layers.osm || !layers.satellite) return;

    if (mode === "osm") {
      map.removeLayer(layers.satellite);
      layers.osm.addTo(map);
    } else {
      map.removeLayer(layers.osm);
      layers.satellite.addTo(map);
    }
    map.invalidateSize();
    renderCanvasDirect();
  }, [mapReady, mode, renderCanvasDirect]);

  // 3. Cache Field Data, Render Polygons & Update Canvas Layer
  useEffect(() => {
    const map = mapInstanceRef.current;
    const L = LRef.current;
    const blendGroup = blendLayerGroupRef.current;
    const polyGroup = polygonGroupRef.current;
    const farIconsGroup = farZoomIconLayerGroupRef.current;
    if (!mapReady || !map || !polyGroup || !blendGroup || !farIconsGroup || !L) return;

    blendGroup.clearLayers();
    polyGroup.clearLayers();
    farIconsGroup.clearLayers();

    allPlots.forEach((p) => {
      const isCurrent = field?.id === p.id;
      const theme = getCropTheme(p.crop);

      const coords = p.raw?.boundary?.coordinates?.[0] || [
        [77.7025, 28.9812],
        [77.7058, 28.9808],
        [77.7088, 28.9822],
        [77.7095, 28.9855],
        [77.7072, 28.9878],
        [77.7038, 28.9872],
        [77.7018, 28.9845],
        [77.7025, 28.9812],
      ];

      const latLngs = coords.map((c: number[]) => [c[1], c[0]]) as [number, number][];
      const closedBoundaryCoords = [...latLngs, latLngs[0]];
      const bounds = L.latLngBounds(latLngs);

      // Cache plant generation and soil texture once, updating if crop theme or boundary coordinates change
      const coordsHash = latLngs.map((c) => `${c[0].toFixed(6)},${c[1].toFixed(6)}`).join(";");
      const cached = cachedPlotsDataRef.current.get(p.id);
      if (!cached || cached.theme.type !== theme.type || cached.coordsHash !== coordsHash) {
        const plotData = generateFieldPlotData(latLngs, p.id, theme, bounds);
        cachedPlotsDataRef.current.set(p.id, plotData);
      }

      // Far-zoom crop icon
      const centroid = bounds.getCenter();
      const farIconHtml = getFarZoomCropIconHtml(theme.type, isCurrent);
      const farCropIcon = L.divIcon({
        className: "far-zoom-crop-marker",
        html: farIconHtml,
        iconSize: [46, 46],
        iconAnchor: [23, 42],
      });

      const farMarker = L.marker(centroid, {
        icon: farCropIcon,
        interactive: true,
      });

      farMarker.on("click", () => {
        onSelectPlot(p.id);
      });

      farMarker.bindTooltip(
        `<div class="minimal-field-marker" style="padding: 4px 8px; font-size: 11px;">
          <span class="marker-title">${p.name}</span>
          <span class="marker-dot">·</span>
          <span class="marker-area">${p.crop}</span>
        </div>`,
        { direction: "top", offset: [0, -18], className: "minimal-floating-label-tooltip" }
      );

      farMarker.addTo(farIconsGroup);

      // Compact, High-Visibility Organic Rounded Earth Fragments (5–15px)
      const blendPatches = generateOrganicRoundedBlendPatches(latLngs, p.id);
      blendPatches.forEach((patch) => {
        const patchPoly = L.polygon(patch.poly, {
          stroke: false,
          fillColor: patch.color,
          fillOpacity: patch.opacity * (isCurrent ? 1.0 : 0.8),
          interactive: false,
        });
        patchPoly.addTo(blendGroup);
      });

      // Core Natural Soil Patch Polygon
      const soilPatchPolygon = L.polygon(latLngs, {
        stroke: false,
        fillColor: theme.soilFill,
        fillOpacity: isCurrent ? 0.94 : 0.82,
        className: `organic-soil-patch ${isCurrent ? "active-patch" : ""}`,
      });

      soilPatchPolygon.on("click", () => {
        onSelectPlot(p.id);
      });

      soilPatchPolygon.addTo(polyGroup);

      // ── Layer 1.5: Soft Combined Organic Cloud Shadow Cast on Field Surface (When Cloudy/Rainy) ──
      const isCloudyCondition =
        (liveWeather?.cloudCover ?? 40) >= 25 ||
        (liveWeather?.rainfall ?? 0) > 0 ||
        liveWeather?.condition?.toLowerCase()?.includes("rain") ||
        liveWeather?.condition?.toLowerCase()?.includes("cloud") ||
        liveWeather?.condition?.toLowerCase()?.includes("storm");

      const windDeg = liveWeather?.windDirection ?? 240;
      const windRad = (windDeg * Math.PI) / 180;
      // Downwind direction vector
      const dxDownwind = Math.sin(windRad);
      const dyDownwind = -Math.cos(windRad);
      const driftX = dxDownwind * 14;
      const driftY = dyDownwind * 10;

      if (isCloudyCondition) {
        const shadowMarker = L.marker(centroid, {
          interactive: false,
          pane: "cloudShadowPane",
          icon: L.divIcon({
            className: "geo-cloud-shadow-container",
            html: getCloudShadowHtml(driftX * 0.7, driftY * 0.7),
            iconSize: [240, 140],
            iconAnchor: [120, 70],
          }),
          zIndexOffset: 100,
        });
        shadowMarker.addTo(polyGroup);
      }

      // Subtle Boundary Outline Stroke
      const boundaryLine = L.polyline(closedBoundaryCoords, {
        color: isCurrent ? theme.stroke : theme.edgeColor,
        weight: isCurrent ? 1.5 : 1.1,
        opacity: isCurrent ? 0.85 : 0.65,
        lineCap: "round",
        lineJoin: "round",
        interactive: false,
      });
      boundaryLine.addTo(polyGroup);
    });

    renderCanvasDirect();

    // Cinematic Smooth 900ms Camera Flight with Viewport Auto-Framing (70-85%)
    if (field && !isDrawingMode) {
      const isFirstLoad = prevFieldIdRef.current === null;

      const currentCenter = map.getCenter();
      const currentLat = currentCenter ? currentCenter.lat : prevCoordsRef.current[0];
      const currentLng = currentCenter ? currentCenter.lng : prevCoordsRef.current[1];

      const destCenter = getFieldCenter();
      const dLat = destCenter[0] - currentLat;
      const dLng = destCenter[1] - currentLng;
      const dist = Math.sqrt(dLng * dLng + dLat * dLat);

      const prefersReducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (flightTimerRef.current) {
        clearTimeout(flightTimerRef.current);
        flightTimerRef.current = null;
      }
      map.stop();

      if (!isFirstLoad && dist > 0.0001 && !prefersReducedMotion) {
        const angleDeg = (Math.atan2(-dLat, dLng) * 180) / Math.PI;
        setMotionBlur({ active: true, angle: angleDeg });

        if (field.raw?.boundary?.coordinates?.[0]) {
          const coords = field.raw.boundary.coordinates[0].map((c: number[]) => [c[1], c[0]]);
          const bounds = L.latLngBounds(coords);
          
          map.flyToBounds(bounds, {
            padding: [90, 90],
            maxZoom: 16,
            duration: 0.9,
            easeLinearity: 0.22,
          });
        } else {
          map.flyTo(destCenter, 15, {
            duration: 0.9,
            easeLinearity: 0.22,
          });
        }

        flightTimerRef.current = setTimeout(() => {
          setMotionBlur({ active: false, angle: 0 });
          map.invalidateSize();
          renderCanvasDirect();
        }, 900);
      } else {
        setMotionBlur({ active: false, angle: 0 });
        if (field.raw?.boundary?.coordinates?.[0]) {
          const coords = field.raw.boundary.coordinates[0].map((c: number[]) => [c[1], c[0]]);
          const bounds = L.latLngBounds(coords);
          map.fitBounds(bounds, { padding: [90, 90], maxZoom: 16, duration: isFirstLoad ? 0 : 0.4 });
        } else {
          map.setView(destCenter, 15);
        }
      }

      prevCoordsRef.current = destCenter;
      prevFieldIdRef.current = field.id;
    }
  }, [mapReady, field, allPlots, getFieldCenter, onSelectPlot, isDrawingMode, mode, renderCanvasDirect]);

  // 4. Ultra-Smooth Live Dragging for Boundary Editing (Dynamically Updates Soil & Crops)
  useEffect(() => {
    const map = mapInstanceRef.current;
    const L = LRef.current;
    const drawGroup = drawingLayerGroupRef.current;
    if (!mapReady || !map || !drawGroup || !L) return;

    drawGroup.clearLayers();

    if (!isDrawingMode) {
      map.off("click");
      if (cachedPlotsDataRef.current.has("live-drawing")) {
        cachedPlotsDataRef.current.delete("live-drawing");
        renderCanvasDirect();
      }
      return;
    }

    map.invalidateSize();

    const onMapClick = (e: any) => {
      onMapClickAddPoint([e.latlng.lat, e.latlng.lng]);
    };

    map.off("click");
    map.on("click", onMapClick);

    let livePoly: any = null;
    if (drawnPoints.length >= 3) {
      const currentCropName = field?.crop || "Wheat";
      const liveTheme = getCropTheme(currentCropName);
      const liveBounds = L.latLngBounds(drawnPoints);

      // 1. Live Soil Patch inside newly adjusted boundary
      L.polygon(drawnPoints, {
        stroke: false,
        fillColor: liveTheme.soilFill,
        fillOpacity: 0.94,
        className: "organic-soil-patch active-patch",
      }).addTo(drawGroup);

      // 2. Live Organic Earth Fragments along modified perimeter
      const livePatches = generateOrganicRoundedBlendPatches(drawnPoints, "live-drawing");
      livePatches.forEach((patch) => {
        L.polygon(patch.poly, {
          stroke: false,
          fillColor: patch.color,
          fillOpacity: patch.opacity,
          interactive: false,
        }).addTo(drawGroup);
      });

      // 3. Live Plant Grid & Soil Texture regenerated across updated polygon
      const livePlotData = generateFieldPlotData(drawnPoints, "live-drawing", liveTheme, liveBounds);
      cachedPlotsDataRef.current.set("live-drawing", livePlotData);
      renderCanvasDirect();

      // 4. Black dotted boundary line (#000000, 1.5px, dasharray 4 4)
      livePoly = L.polygon(drawnPoints, {
        color: "#000000",
        weight: 1.5,
        dashArray: "4, 4",
        fillColor: "transparent",
      }).addTo(drawGroup);
    } else if (drawnPoints.length === 2) {
      cachedPlotsDataRef.current.delete("live-drawing");
      renderCanvasDirect();

      livePoly = L.polyline(drawnPoints, {
        color: "#000000",
        weight: 1.5,
        dashArray: "4, 4",
      }).addTo(drawGroup);
    } else {
      cachedPlotsDataRef.current.delete("live-drawing");
      renderCanvasDirect();
    }

    drawnPoints.forEach((pt, idx) => {
      const vertexIcon = L.divIcon({
        className: "gemini-vertex-marker",
        html: `<div class="gemini-vertex-dot"><span>${idx + 1}</span></div>`,
        iconSize: [26, 26],
        iconAnchor: [13, 13],
      });

      const marker = L.marker(pt, {
        icon: vertexIcon,
        draggable: true,
        autoPan: true,
      });

      marker.on("drag", (e: any) => {
        const newPos = e.target.getLatLng();
        livePointsRef.current[idx] = [newPos.lat, newPos.lng];
        if (livePoly) {
          livePoly.setLatLngs(livePointsRef.current);
        }
      });

      marker.on("dragend", (e: any) => {
        const newPos = e.target.getLatLng();
        onUpdatePoint(idx, [newPos.lat, newPos.lng]);
      });

      marker.addTo(drawGroup);
    });

    if (drawnPoints.length >= 2) {
      const edgesCount = drawnPoints.length >= 3 ? drawnPoints.length : drawnPoints.length - 1;

      for (let i = 0; i < edgesCount; i++) {
        const p1 = drawnPoints[i];
        const p2 = drawnPoints[(i + 1) % drawnPoints.length];
        const midLat = (p1[0] + p2[0]) / 2;
        const midLng = (p1[1] + p2[1]) / 2;

        const midpointIcon = L.divIcon({
          className: "gemini-midpoint-marker",
          html: `<div class="gemini-midpoint-dot">+</div>`,
          iconSize: [18, 18],
          iconAnchor: [9, 9],
        });

        const midMarker = L.marker([midLat, midLng], {
          icon: midpointIcon,
          draggable: true,
        });

        midMarker.on("click", (e: any) => {
          L.DomEvent.stopPropagation(e);
          onInsertPoint(i + 1, [midLat, midLng]);
        });

        midMarker.on("dragend", (e: any) => {
          const newPos = e.target.getLatLng();
          onInsertPoint(i + 1, [newPos.lat, newPos.lng]);
        });

        midMarker.addTo(drawGroup);
      }
    }

    return () => {
      map.off("click", onMapClick);
    };
  }, [isDrawingMode, drawnPoints, field, onMapClickAddPoint, onUpdatePoint, onInsertPoint, renderCanvasDirect]);

  const handleManageLandPress = useCallback(() => {
    const map = mapInstanceRef.current;
    const fieldCenter = getFieldCenter();
    const L = LRef.current;

    if (map && L && field) {
      const currentCenter = map.getCenter();
      const currentZoom = map.getZoom();
      const dLat = currentCenter.lat - fieldCenter[0];
      const dLng = currentCenter.lng - fieldCenter[1];
      const dist = Math.sqrt(dLat * dLat + dLng * dLng);
      const zoomDiff = Math.abs(currentZoom - 15);

      // If user is panned or zoomed away from the field: smoothly fly back first!
      if (dist > 0.0015 || zoomDiff > 1.5) {
        if (field.raw?.boundary?.coordinates?.[0]) {
          const coords = field.raw.boundary.coordinates[0].map((c: number[]) => [c[1], c[0]]);
          const bounds = L.latLngBounds(coords);
          map.flyToBounds(bounds, {
            padding: [90, 90],
            maxZoom: 16,
            duration: 0.85,
            easeLinearity: 0.22,
          });
        } else {
          map.flyTo(fieldCenter, 15, { duration: 0.85, easeLinearity: 0.22 });
        }

        // Settle at field zoom, then open the manage-land interface
        setTimeout(() => {
          onOpenManageFields();
        }, 850);
        return;
      }
    }

    // Already showing that field: open manage land immediately!
    onOpenManageFields();
  }, [field, getFieldCenter, onOpenManageFields]);

  const handleLocateMe = () => {
    if ("geolocation" in navigator && mapInstanceRef.current) {
      navigator.geolocation.getCurrentPosition((pos) => {
        mapInstanceRef.current.flyTo([pos.coords.latitude, pos.coords.longitude], 15, {
          duration: 0.9,
          easeLinearity: 0.22,
        });
      });
    }
  };

  return (
    <div className="map-wrapper" style={{ position: "absolute", inset: 0, width: "100vw", height: "100vh", zIndex: 1, overflow: "hidden" }}>
      {/* 1. Full Screen Leaflet Map Canvas */}
      <div
        ref={mapContainerRef}
        className={`map-canvas ${isDrawingMode ? "cursor-crosshair" : ""}`}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", zIndex: 1 }}
      />

      {/* 2. Real-Time Hardware-Accelerated 60FPS Plant & Soil Canvas Layer */}
      <canvas
        ref={canvasRef}
        className="map-vector-overlay-canvas"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          zIndex: 2,
        }}
      />

      {/* 3. Topmost Environmental Weather Layer: Cloud Cluster & Weather Controls (ABOVE CROPS) */}
      <div
        ref={weatherOverlayContainerRef}
        className="map-environmental-weather-overlay"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          zIndex: 10,
          overflow: "visible",
        }}
      >
        <div
          ref={weatherAnchorRef}
          className="geo-weather-anchor"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            pointerEvents: "auto",
            transformOrigin: "center center",
            willChange: "transform",
          }}
        />
      </div>

      {/* 4. Directional Motion Blur Overlay */}
      {motionBlur.active && (
        <div
          className="map-directional-motion-overlay"
          style={{
            transform: `rotate(${motionBlur.angle}deg)`,
          }}
        >
          <div className="motion-streak-layer" />
        </div>
      )}

      {/* 4. Floating Top-Left Controls: Menu & Chat Dynamic Stack + Neutral Field Switcher */}
      <div className="floating-gemini-menu" style={{ zIndex: 650 }}>
        {/* Dynamic Priority Stack: Menu above Chat (State 1) vs Chat above Menu (State 2) */}
        <div className={`home-nav-buttons-stack ${isChatOpen ? "chat-is-open" : "chat-is-closed"}`}>
          {/* Menu Button */}
          <button
            type="button"
            className="gemini-float-btn nav-btn-menu"
            onClick={onMenuToggle}
            title={t("menu")}
            aria-label={t("menu")}
          >
            <Menu size={18} />
          </button>

          {/* Chat Button */}
          <button
            type="button"
            className={`gemini-float-btn nav-btn-chat ${isChatOpen ? "active" : ""}`}
            onClick={onChatToggle}
            title={isChatOpen ? "Close AI chat" : "Open AI chat"}
            aria-label={isChatOpen ? "Close AI chat" : "Open AI chat"}
          >
            <MessageSquare size={18} />
          </button>
        </div>

        {/* Field Switcher Pill & Dropdown */}
        <div className="field-switcher-wrapper">
          <button
            className="gemini-float-field-pill"
            suppressHydrationWarning
            onClick={() => setFieldSwitcherOpen(!fieldSwitcherOpen)}
            title={t("map_select_field")}
          >
            <strong suppressHydrationWarning>{field ? field.name : t("map_select_field")}</strong>
            <ChevronDown size={14} className={`chevron ${fieldSwitcherOpen ? "rotate" : ""}`} />
          </button>

          {/* Minimal Dropdown: ONLY Field Name + Location */}
          {fieldSwitcherOpen && (
            <div className="field-switcher-dropdown">
              <div className="dropdown-list">
                {allPlots.map((p) => {
                  const isSelected = field?.id === p.id;
                  const loc = p.locationName || p.raw?.location_name || "Bengaluru, Karnataka";
                  return (
                    <div
                      key={p.id}
                      className={`dropdown-field-item ${isSelected ? "selected" : ""}`}
                      onClick={() => {
                        onSelectPlot(p.id);
                        setFieldSwitcherOpen(false);
                      }}
                    >
                      <div className="field-item-main">
                        <strong className="field-name-text">{p.name}</strong>
                        <span className="field-location-text">{loc}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 5. Neutral Google Maps-style Bottom Left Layer Switcher Button */}
      <div className="google-layers-box" style={{ zIndex: 500 }}>
        <button
          className="google-layer-btn"
          onClick={() => setMode(mode === "osm" ? "satellite" : "osm")}
          title={mode === "osm" ? t("map_satellite") : t("map_normal_map")}
        >
          <div
            className={`google-layer-thumb ${mode === "osm" ? "is-map" : "is-satellite"}`}
          />
          <span className="google-layer-label">
            {mode === "osm" ? t("map_satellite") : t("map_normal_map")}
          </span>
        </button>
      </div>

      {/* 6. Floating Top-Right Controls Stack (Account Avatar + GPS Location + Manage Land + Language) */}
      <div className="map-right-controls" style={{ zIndex: 500 }}>
        {/* 1. Profile / Account Button */}
        {onOpenAccount && (
          <button
            type="button"
            className="google-profile-avatar-btn"
            onClick={onOpenAccount}
            title={t("account_title")}
            aria-label={t("account_title")}
          >
            <div className="google-avatar-circle">
              <span>{farmerInitials || "AK"}</span>
            </div>
          </button>
        )}

        {/* 2. My Location (GPS) */}
        <button
          type="button"
          className="map-round-btn locate-me-btn"
          onClick={handleLocateMe}
          title={t("map_my_location")}
          aria-label={t("map_my_location")}
        >
          <Navigation size={18} />
        </button>

        {/* 3. Manage Land / Layers */}
        <button
          type="button"
          className="map-round-btn manage-land-btn"
          onClick={handleManageLandPress}
          title={t("map_go_to_my_field")}
          aria-label={t("map_manage_land")}
        >
          <Layers size={18} />
        </button>

        {/* 4. Weather Forecast Quick Action */}
        <button
          type="button"
          className="map-round-btn weather-quick-btn"
          onClick={() => router.push("/weather")}
          title={t("nav_weather")}
          aria-label={t("nav_weather")}
        >
          <CloudSun size={18} />
        </button>
      </div>

      {/* 7. Smooth visual layout */}
      {!isDrawingMode && <div className="map-bottom-gradient" style={{ zIndex: 10 }} />}
    </div>
  );
}
