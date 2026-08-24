"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { GeoJSONPolygon } from "@/lib/types";
import { Navigation, ZoomIn, ZoomOut } from "lucide-react";

interface FieldMiniMapProps {
  boundary?: GeoJSONPolygon;
  fieldName?: string;
  cropName?: string;
  interactive?: boolean;
}

export default function FieldMiniMap({
  boundary,
  fieldName,
  cropName,
  interactive = true,
}: FieldMiniMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const polyRef = useRef<any>(null);

  const handleRecenter = useCallback(() => {
    if (mapInstanceRef.current && polyRef.current) {
      try {
        mapInstanceRef.current.fitBounds(polyRef.current.getBounds(), {
          padding: [36, 36],
          maxZoom: 17,
        });
      } catch {
        // ignore
      }
    }
  }, []);

  const handleZoomIn = useCallback(() => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.zoomIn();
    }
  }, []);

  const handleZoomOut = useCallback(() => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.zoomOut();
    }
  }, []);

  useEffect(() => {
    if (!mapContainerRef.current) return;

    let isMounted = true;

    import("leaflet").then((L) => {
      if (!isMounted || !mapContainerRef.current) return;

      // Safe patch for Leaflet DomUtil to prevent _leaflet_pos on detached/animating elements
      if (L.DomUtil) {
        if (!(L.DomUtil as any)._posPatched) {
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
      }

      // Clean up previous instance or leaflet_id on the DOM container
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

      // Default center
      let center: [number, number] = [28.97, 77.71];
      let latLngs: [number, number][] = [];

      if (boundary?.coordinates?.[0] && boundary.coordinates[0].length >= 3) {
        latLngs = boundary.coordinates[0].map(([lng, lat]) => [lat, lng]);
        center = latLngs[0];
      }

      try {
        const map = L.map(mapContainerRef.current, {
          center,
          zoom: 16,
          zoomControl: false,
          attributionControl: false,
          dragging: interactive,
          touchZoom: interactive,
          scrollWheelZoom: interactive,
          doubleClickZoom: interactive,
          boxZoom: interactive,
          keyboard: interactive,
        });

        mapInstanceRef.current = map;

        // Real High-Resolution Satellite Tile Layer (ESRI World Imagery)
        const satLayer = L.tileLayer(
          "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
          {
            maxZoom: 19,
            attribution: "Esri Satellite",
          }
        );
        satLayer.addTo(map);

        // Render polygon boundary with clean glowing green styling
        if (latLngs.length >= 3) {
          const poly = L.polygon(latLngs, {
            color: "#4ade80",
            weight: 3.5,
            fillColor: "#16a34a",
            fillOpacity: 0.35,
            lineJoin: "round",
            lineCap: "round",
          }).addTo(map);

          polyRef.current = poly;

          try {
            map.fitBounds(poly.getBounds(), { padding: [36, 36], maxZoom: 17 });
          } catch {
            // ignore
          }
        }

        // Invalidate size once container settles
        const timer = setTimeout(() => {
          if (isMounted && mapInstanceRef.current) {
            try {
              mapInstanceRef.current.invalidateSize();
              if (polyRef.current) {
                mapInstanceRef.current.fitBounds(polyRef.current.getBounds(), {
                  padding: [36, 36],
                  maxZoom: 17,
                });
              }
            } catch {
              // ignore
            }
          }
        }, 200);

        return () => clearTimeout(timer);
      } catch (err) {
        console.warn("[FieldMiniMap] Map init error:", err);
      }
    });

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.off();
          mapInstanceRef.current.remove();
        } catch {
          // ignore
        }
        mapInstanceRef.current = null;
      }
    };
  }, [boundary, interactive]);

  return (
    <div className="field-mini-map-container" style={{ position: "relative", width: "100%", height: "100%" }}>
      <div ref={mapContainerRef} className="field-mini-leaflet-map" style={{ width: "100%", height: "100%" }} />
      <div className="field-mini-map-vignette" />

      {/* Floating Controls for Interactive Map */}
      {interactive && (
        <div
          style={{
            position: "absolute",
            bottom: 12,
            right: 12,
            display: "flex",
            flexDirection: "column",
            gap: 6,
            zIndex: 400,
          }}
        >
          <button
            type="button"
            onClick={handleRecenter}
            title="Recenter field"
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              background: "#ffffff",
              border: "1px solid #e5e7eb",
              color: "#111827",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
            }}
          >
            <Navigation size={14} />
          </button>
          <button
            type="button"
            onClick={handleZoomIn}
            title="Zoom in"
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              background: "#ffffff",
              border: "1px solid #e5e7eb",
              color: "#111827",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
            }}
          >
            <ZoomIn size={14} />
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            title="Zoom out"
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              background: "#ffffff",
              border: "1px solid #e5e7eb",
              color: "#111827",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
            }}
          >
            <ZoomOut size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
