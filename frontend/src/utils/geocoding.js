const BASE = 'https://nominatim.openstreetmap.org';

/** Readable address for a point. Falls back to its coordinates. */
export async function reverseGeocode(lat, lng) {
  try {
    const res = await fetch(`${BASE}/reverse?format=jsonv2&lat=${lat}&lon=${lng}`);
    const data = await res.json();
    return data.display_name || formatCoords(lat, lng);
  } catch (e) {
    return formatCoords(lat, lng);
  }
}

export function formatCoords(lat, lng) {
  return `${Number(lat).toFixed(5)}, ${Number(lng).toFixed(5)}`;
}

/** Throws if the search fails or is aborted, so "no results" and "failed" can be told apart. */
export async function forwardGeocode(query, signal) {
  const url = `${BASE}/search?format=jsonv2&limit=6&q=${encodeURIComponent(query)}`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Search failed (${res.status})`);
  const data = await res.json();
  return data.map((item) => ({
    lat: Number(item.lat),
    lng: Number(item.lon),
    address: item.display_name
  }));
}
