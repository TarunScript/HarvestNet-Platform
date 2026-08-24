"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { FieldEvent } from "@/lib/field-events";
import { PlotItem } from "@/lib/types";
import {
  Cloud, Wind, Sun, Thermometer, Bug, Leaf, Droplets, AlertTriangle,
} from "lucide-react";

// ─── Event Icon Mapping ────────────────────────────────────────
function EventIcon({ type, size = 20 }: { type: string; size?: number }) {
  switch (type) {
    case "RAIN": return <Cloud size={size} />;
    case "WIND": return <Wind size={size} />;
    case "SUN": return <Sun size={size} />;
    case "HEAT": return <Thermometer size={size} />;
    case "FROST": return <Thermometer size={size} />;
    case "DROUGHT": return <Droplets size={size} />;
    case "SOIL_MOISTURE": return <Droplets size={size} />;
    case "VEGETATION_STRESS": return <Leaf size={size} />;
    case "PEST_RISK": return <Bug size={size} />;
    case "DISEASE_RISK": return <AlertTriangle size={size} />;
    default: return <AlertTriangle size={size} />;
  }
}

function severityColor(severity: string): string {
  switch (severity) {
    case "HIGH": return "var(--severity-high)";
    case "MODERATE": return "var(--severity-moderate)";
    case "LOW": return "var(--severity-low)";
    default: return "var(--color-text-tertiary)";
  }
}

// ─── Rain Particle Canvas ──────────────────────────────────────
function RainCanvas({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);

  useEffect(() => {
    if (!active || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };
    resize();

    const drops: { x: number; y: number; speed: number; length: number; opacity: number }[] = [];
    for (let i = 0; i < 60; i++) {
      drops.push({
        x: Math.random() * canvas.offsetWidth,
        y: Math.random() * canvas.offsetHeight,
        speed: 2 + Math.random() * 3,
        length: 8 + Math.random() * 15,
        opacity: 0.1 + Math.random() * 0.25,
      });
    }

    const animate = () => {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);
      drops.forEach((d) => {
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - 1, d.y + d.length);
        ctx.strokeStyle = `rgba(147, 197, 253, ${d.opacity})`;
        ctx.lineWidth = 1;
        ctx.stroke();
        d.y += d.speed;
        d.x -= 0.3;
        if (d.y > canvas.offsetHeight) {
          d.y = -d.length;
          d.x = Math.random() * canvas.offsetWidth;
        }
      });
      animRef.current = requestAnimationFrame(animate);
    };
    animate();

    return () => cancelAnimationFrame(animRef.current);
  }, [active]);

  if (!active) return null;
  return <canvas ref={canvasRef} className="globe-rain-canvas" />;
}

// ─── Wind Particle Canvas ──────────────────────────────────────
function WindCanvas({ active, speed }: { active: boolean; speed: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);

  useEffect(() => {
    if (!active || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    };
    resize();

    const w = canvas.offsetWidth;
    const h = canvas.offsetHeight;
    const particles: { x: number; y: number; speed: number; opacity: number }[] = [];
    for (let i = 0; i < 30; i++) {
      particles.push({
        x: Math.random() * w,
        y: h * 0.4 + Math.random() * h * 0.4,
        speed: (speed / 20) * (1 + Math.random() * 2),
        opacity: 0.08 + Math.random() * 0.15,
      });
    }

    const animate = () => {
      if (!ctx || !canvas) return;
      ctx.clearRect(0, 0, w, h);
      particles.forEach((p) => {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + 25 + speed * 0.5, p.y + Math.sin(p.x * 0.02) * 3);
        ctx.strokeStyle = `rgba(148, 163, 184, ${p.opacity})`;
        ctx.lineWidth = 1.5;
        ctx.lineCap = "round";
        ctx.stroke();
        p.x += p.speed;
        if (p.x > w + 30) {
          p.x = -30;
          p.y = h * 0.4 + Math.random() * h * 0.4;
        }
      });
      animRef.current = requestAnimationFrame(animate);
    };
    animate();

    return () => cancelAnimationFrame(animRef.current);
  }, [active, speed]);

  if (!active) return null;
  return <canvas ref={canvasRef} className="globe-wind-canvas" />;
}

// ─── Main Globe Component ──────────────────────────────────────
interface GlobeCanvasProps {
  field: PlotItem | null;
  events: FieldEvent[];
  selectedEvent: FieldEvent | null;
  onEventClick: (event: FieldEvent) => void;
  onEventDismiss: () => void;
  onAskAI: (event: FieldEvent) => void;
}

export default function GlobeCanvas({
  field,
  events,
  selectedEvent,
  onEventClick,
  onEventDismiss,
  onAskAI,
}: GlobeCanvasProps) {
  const [isIdle, setIsIdle] = useState(true);
  const idleTimeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const handleInteraction = useCallback(() => {
    setIsIdle(false);
    clearTimeout(idleTimeout.current);
    idleTimeout.current = setTimeout(() => setIsIdle(true), 5000);
  }, []);

  useEffect(() => {
    return () => clearTimeout(idleTimeout.current);
  }, []);

  const hasRain = events.some((e) => e.type === "RAIN");
  const windEvent = events.find((e) => e.type === "WIND");

  return (
    <div
      className="globe-container"
      onMouseMove={handleInteraction}
      onTouchStart={handleInteraction}
    >
      {/* Atmospheric background */}
      <div className="globe-atmosphere" />

      {/* Particle layers */}
      <RainCanvas active={hasRain} />
      <WindCanvas active={!!windEvent} speed={windEvent ? Number(windEvent.data.speed_kmh) || 12 : 0} />

      {/* Globe sphere */}
      <div className={`globe-sphere ${isIdle ? "globe-idle" : ""}`}>
        {/* Terrain texture overlay */}
        <div className="globe-terrain" />

        {/* Field boundary highlight */}
        {field && (
          <div className="globe-field-marker">
            <div className="globe-field-boundary">
              <div className="globe-field-label">
                <Leaf size={14} />
                <span>{field.name}</span>
              </div>
              <div className="globe-field-meta">
                {field.crop} · {field.area}
              </div>
            </div>
            <div className="globe-field-pulse" />
          </div>
        )}
      </div>

      {/* Environmental event markers (Z=1 layer) */}
      <div className="globe-events-layer">
        {events.map((event) => (
          <button
            key={event.id}
            className={`globe-event-marker ${selectedEvent?.id === event.id ? "active" : ""}`}
            style={{
              left: `${event.position.x}%`,
              top: `${event.position.y}%`,
              "--marker-color": severityColor(event.severity),
            } as React.CSSProperties}
            onClick={() => onEventClick(event)}
            title={event.label}
          >
            <div className="globe-event-icon">
              <EventIcon type={event.type} size={16} />
            </div>
            {event.severity !== "LOW" && (
              <span className="globe-event-badge">{event.severity === "HIGH" ? "!" : "·"}</span>
            )}
          </button>
        ))}
      </div>

      {/* Event Popover */}
      {selectedEvent && (
        <div
          className="globe-popover"
          style={{
            left: `${Math.min(Math.max(selectedEvent.position.x, 15), 70)}%`,
            top: `${Math.min(Math.max(selectedEvent.position.y - 5, 10), 50)}%`,
          }}
        >
          <div className="globe-popover-header">
            <div className="globe-popover-icon" style={{ color: severityColor(selectedEvent.severity) }}>
              <EventIcon type={selectedEvent.type} size={18} />
            </div>
            <div>
              <h4>{selectedEvent.label}</h4>
              <span className="globe-popover-freq">{selectedEvent.updateFrequency} updates</span>
            </div>
            <button className="globe-popover-close" onClick={onEventDismiss}>×</button>
          </div>
          <p className="globe-popover-desc">{selectedEvent.description}</p>
          <div className="globe-popover-data">
            {Object.entries(selectedEvent.data)
              .filter(([, v]) => typeof v !== "boolean")
              .slice(0, 3)
              .map(([k, v]) => (
                <div key={k} className="globe-popover-stat">
                  <span className="globe-popover-stat-label">{k.replace(/_/g, " ")}</span>
                  <span className="globe-popover-stat-value">{String(v)}</span>
                </div>
              ))}
          </div>
          <button className="globe-popover-ask" onClick={() => onAskAI(selectedEvent)}>
            Ask AI about this →
          </button>
        </div>
      )}

      {/* Field info floating card */}
      {field && (
        <div className="globe-field-info">
          <div className="globe-field-info-row">
            <span className="globe-field-info-label">Vegetation</span>
            <span className="globe-field-info-value" style={{ color: field.ndvi > 0.5 ? "var(--color-success)" : "var(--color-warning)" }}>
              {field.ndvi > 0.5 ? "Good" : field.ndvi > 0.3 ? "Moderate" : "Low"}
            </span>
          </div>
          <div className="globe-field-info-row">
            <span className="globe-field-info-label">NDVI</span>
            <span className="globe-field-info-value">{field.ndvi.toFixed(2)}</span>
          </div>
          <div className="globe-field-info-row">
            <span className="globe-field-info-label">Status</span>
            <span className={`globe-field-info-badge ${field.statusClass}`}>{field.status}</span>
          </div>
        </div>
      )}
    </div>
  );
}
