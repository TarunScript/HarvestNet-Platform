/**
 * Utilities for calculating geodesic polygon area and perimeter on satellite maps.
 */

// Convert degrees to radians
function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Calculates distance between two [lat, lng] points in meters using Haversine formula.
 */
export function calculateDistanceMeters(p1: [number, number], p2: [number, number]): number {
  const R = 6371000; // Earth radius in meters
  const dLat = toRad(p2[0] - p1[0]);
  const dLng = toRad(p2[1] - p1[1]);
  const lat1 = toRad(p1[0]);
  const lat2 = toRad(p2[0]);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLng / 2) * Math.sin(dLng / 2) * Math.cos(lat1) * Math.cos(lat2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Calculates perimeter of polygon in meters.
 */
export function calculatePerimeterMeters(points: [number, number][]): number {
  if (points.length < 2) return 0;
  let total = 0;
  for (let i = 0; i < points.length; i++) {
    const next = points[(i + 1) % points.length];
    total += calculateDistanceMeters(points[i], next);
  }
  return total;
}

/**
 * Calculates area of polygon on Earth surface in square meters (Spherical polygon area).
 */
export function calculateAreaSqMeters(points: [number, number][]): number {
  if (points.length < 3) return 0;

  const R = 6371000;
  let total = 0;

  for (let i = 0; i < points.length; i++) {
    const p1 = points[i];
    const p2 = points[(i + 1) % points.length];

    const lat1 = toRad(p1[0]);
    const lat2 = toRad(p2[0]);
    const lng1 = toRad(p1[1]);
    const lng2 = toRad(p2[1]);

    total += (lng2 - lng1) * (2 + Math.sin(lat1) + Math.sin(lat2));
  }

  const area = Math.abs((total * R * R) / 2.0);
  return area;
}

/**
 * Helper to format area into Acres and Hectares.
 */
export function formatArea(points: [number, number][]): { acres: string; hectares: string; sqMeters: string } {
  const sqM = calculateAreaSqMeters(points);
  const acres = (sqM / 4046.86).toFixed(2);
  const hectares = (sqM / 10000).toFixed(2);
  return {
    acres: `${acres} acres`,
    hectares: `${hectares} ha`,
    sqMeters: `${Math.round(sqM).toLocaleString()} m²`,
  };
}

/**
 * Helper to format perimeter into meters or km.
 */
export function formatPerimeter(points: [number, number][]): string {
  const meters = calculatePerimeterMeters(points);
  if (meters > 1000) {
    return `${(meters / 1000).toFixed(2)} km`;
  }
  return `${Math.round(meters)} m`;
}
