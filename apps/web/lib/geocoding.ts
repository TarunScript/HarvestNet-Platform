/**
 * OpenStreetMap & Photon Global Geocoding Client
 * Enables fast global city/village/town/district search worldwide.
 */

export interface GeocodingResult {
  place_id: number;
  osm_id: number;
  display_name: string;
  name: string;
  lat: number;
  lng: number;
  type: string;
  country?: string;
  state?: string;
}

export async function searchLocationOSM(query: string): Promise<GeocodingResult[]> {
  if (!query || query.trim().length < 2) return [];

  // 1. First try our Next.js internal server-side proxy route (bypasses CORS/rate limits)
  try {
    const encoded = encodeURIComponent(query.trim());
    const res = await fetch(`/api/geocode?q=${encoded}`);
    if (res.ok) {
      const data = await res.json();
      if (data.results && Array.isArray(data.results) && data.results.length > 0) {
        return data.results;
      }
    }
  } catch (err) {
    console.warn("[geocoding] Internal route fallback, trying direct OSM:", err);
  }

  // 2. Direct client-side Nominatim query as secondary fallback
  try {
    const encoded = encodeURIComponent(query.trim());
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encoded}&addressdetails=1&limit=8`;

    const res = await fetch(url, {
      headers: {
        "Accept-Language": "en,hi,pt,zh,ru,es,fr,ar",
      },
    });

    if (!res.ok) return [];

    const data = await res.json();
    return data.map((item: any) => ({
      place_id: item.place_id,
      osm_id: item.osm_id,
      display_name: item.display_name,
      name: item.name || item.display_name.split(",")[0],
      lat: parseFloat(item.lat),
      lng: parseFloat(item.lon),
      type: item.type || item.class || "location",
      country: item.address?.country,
      state: item.address?.state || item.address?.state_district,
    }));
  } catch (err) {
    console.warn("[geocoding] Direct search failed:", err);
    return [];
  }
}
