import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q");

  if (!q || q.trim().length < 2) {
    return NextResponse.json({ results: [] });
  }

  const query = q.trim();

  // 1. Primary: OpenStreetMap Nominatim with robust server headers
  try {
    const encoded = encodeURIComponent(query);
    const nominatimUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encoded}&addressdetails=1&limit=10`;

    const res = await fetch(nominatimUrl, {
      headers: {
        "Accept-Language": "en,hi,pt,zh,ru,es,fr,ar",
        "User-Agent": "HarvestNet-Platform-Geo/1.0 (https://harvestnet.platform; admin@harvestnet.io)",
      },
      next: { revalidate: 3600 }, // Cache 1 hour
    });

    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length > 0) {
        const results = data.map((item: any) => ({
          place_id: item.place_id,
          osm_id: item.osm_id,
          display_name: item.display_name,
          name: item.name || item.display_name.split(",")[0],
          lat: parseFloat(item.lat),
          lng: parseFloat(item.lon),
          type: item.type || item.class || "location",
          country: item.address?.country,
          state: item.address?.state || item.address?.state_district || item.address?.county,
        }));
        return NextResponse.json({ results });
      }
    }
  } catch (err) {
    console.warn("[geocode-api] Nominatim search error:", err);
  }

  // 2. Fallback: Photon Komoot Geocoder (High Availability OSM Global Mirror)
  try {
    const encoded = encodeURIComponent(query);
    const photonUrl = `https://photon.komoot.io/api/?q=${encoded}&limit=8`;

    const res = await fetch(photonUrl, {
      headers: {
        "User-Agent": "HarvestNet-Platform-Geo/1.0",
      },
    });

    if (res.ok) {
      const data = await res.json();
      if (data.features && Array.isArray(data.features)) {
        const results = data.features.map((feat: any, idx: number) => {
          const props = feat.properties || {};
          const coords = feat.geometry?.coordinates || [0, 0];
          const name = props.name || props.city || props.street || query;
          const parts = [name, props.city, props.state, props.country].filter(Boolean);
          return {
            place_id: props.osm_id || idx + 1000,
            osm_id: props.osm_id || idx,
            display_name: parts.join(", "),
            name: name,
            lat: coords[1],
            lng: coords[0],
            type: props.type || "location",
            country: props.country,
            state: props.state,
          };
        });
        return NextResponse.json({ results });
      }
    }
  } catch (err) {
    console.warn("[geocode-api] Photon fallback error:", err);
  }

  return NextResponse.json({ results: [] });
}
