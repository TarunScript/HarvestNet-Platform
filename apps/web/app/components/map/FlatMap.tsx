"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { PlotItem } from "@/lib/types";
import { Navigation, Plus, Menu, MessageSquare, ChevronDown, Check, Sprout, Layers, User, CloudSun } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";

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

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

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

      // ── Floating Minimal Location Label Sitting Above the Field ──
      const topLat = bounds.getNorth();
      const centerLng = centroid.lng;

      const floatingLabelMarker = L.marker([topLat, centerLng], {
        interactive: true,
        icon: L.divIcon({
          className: "minimal-floating-marker-container",
          html: `
            <div class="minimal-field-marker">
              <span class="marker-title">${p.name}</span>
              <span class="marker-dot">·</span>
              <span class="marker-area">${p.area}</span>
            </div>
          `,
          iconSize: [140, 36],
          iconAnchor: [70, 42],
        }),
      });

      floatingLabelMarker.on("click", () => {
        onSelectPlot(p.id);
      });

      floatingLabelMarker.addTo(polyGroup);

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

      {/* 3. Directional Motion Blur Overlay */}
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
