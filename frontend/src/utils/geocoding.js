export async function reverseGeocode(lat, lng) {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`;
    const res = await fetch(url, {
      headers: {
        // Best-effort; browsers may ignore custom User-Agent headers.
        'User-Agent': 'CargoLink Demo'
      }
    });
    const data = await res.json();
    return data.display_name || `${Number(lat).toFixed(5)}, ${Number(lng).toFixed(5)}`;
  } catch (e) {
    return `${Number(lat).toFixed(5)}, ${Number(lng).toFixed(5)}`;
  }
}

export async function forwardGeocode(query) {
  const q = (query || '').trim();
  if (!q) return [];

  try {
    // Increased limit to 10 and added addressdetails=1 for better data
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=10&addressdetails=1&q=${encodeURIComponent(q)}`;
    const res = await fetch(url, {
      headers: {
        'User-Agent': 'CargoLink Demo'
      }
    });
    const data = await res.json();
    return (data || []).map((item) => ({
      lat: Number(item.lat),
      lng: Number(item.lon),
      address: item.display_name,
      // Provide a shorter display name if available
      shortAddress: item.name || item.display_name.split(',')[0]
    }));
  } catch (e) {
    return [];
  }
}

