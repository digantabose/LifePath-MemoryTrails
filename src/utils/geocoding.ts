export interface GeoPlace {
  label: string;
  region: string;
  lat: number;
  lon: number;
}

export const POPULAR_PLACES: GeoPlace[] = [
  { label: 'Positano, Italy', region: 'Campania, Italy', lat: 40.6281, lon: 14.485 },
  { label: 'Reykjavik, Iceland', region: 'Capital Region, Iceland', lat: 64.1466, lon: -21.9426 },
  { label: 'Patagonia, Chile', region: 'Torres del Paine, Chile', lat: -50.9423, lon: -73.4068 },
  { label: 'Lisbon, Portugal', region: 'Lisboa, Portugal', lat: 38.7223, lon: -9.1393 },
  { label: 'Banff, Canada', region: 'Alberta, Canada', lat: 51.1784, lon: -115.5708 },
  { label: 'Paris, France', region: 'Île-de-France, France', lat: 48.8566, lon: 2.3522 },
  { label: 'Tokyo, Japan', region: 'Kanto, Japan', lat: 35.6762, lon: 139.6503 },
  { label: 'Kyoto, Japan', region: 'Kansai, Japan', lat: 35.0116, lon: 135.7681 },
  { label: 'New York, USA', region: 'New York, United States', lat: 40.7128, lon: -74.006 },
  { label: 'San Francisco, USA', region: 'California, United States', lat: 37.7749, lon: -122.4194 },
  { label: 'London, UK', region: 'England, United Kingdom', lat: 51.5072, lon: -0.1276 },
  { label: 'Rome, Italy', region: 'Lazio, Italy', lat: 41.9028, lon: 12.4964 },
  { label: 'Santorini, Greece', region: 'South Aegean, Greece', lat: 36.3932, lon: 25.4615 },
  { label: 'Bali, Indonesia', region: 'Indonesia', lat: -8.3405, lon: 115.092 },
  { label: 'Sydney, Australia', region: 'New South Wales, Australia', lat: -33.8688, lon: 151.2093 },
  { label: 'Seoul, South Korea', region: 'South Korea', lat: 37.5665, lon: 126.978 },
  { label: 'Dubai, UAE', region: 'United Arab Emirates', lat: 25.2048, lon: 55.2708 },
  { label: 'Singapore', region: 'Singapore', lat: 1.3521, lon: 103.8198 },
  { label: 'Cape Town, South Africa', region: 'Western Cape, South Africa', lat: -33.9249, lon: 18.4241 },
  { label: 'Queenstown, New Zealand', region: 'Otago, New Zealand', lat: -45.0312, lon: 168.6626 },
  { label: 'Zurich, Switzerland', region: 'Switzerland', lat: 47.3769, lon: 8.5417 },
  { label: 'Cairo, Egypt', region: 'Egypt', lat: 30.0444, lon: 31.2357 },
  { label: 'Marrakech, Morocco', region: 'Morocco', lat: 31.6295, lon: -7.9811 },
  { label: 'Mumbai, India', region: 'Maharashtra, India', lat: 19.076, lon: 72.8777 },
  { label: 'Dhaka, Bangladesh', region: 'Bangladesh', lat: 23.8103, lon: 90.4125 },
];

export function formatCoordinates(lat: number, lon: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lonDir = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(4)}° ${latDir}, ${Math.abs(lon).toFixed(4)}° ${lonDir}`;
}

export function latLonToMapXY(lat: number, lon: number): { mapX: number; mapY: number } {
  const clampedLon = Math.max(-180, Math.min(180, lon));
  const clampedLat = Math.max(-80, Math.min(80, lat));
  const mapX = Math.round(((clampedLon + 180) / 360) * 350 + 25);
  const mapY = Math.round(((80 - clampedLat) / 160) * 240 + 40);
  return {
    mapX: Math.max(25, Math.min(375, mapX)),
    mapY: Math.max(40, Math.min(285, mapY)),
  };
}

export function filterLocalPlaces(query: string): GeoPlace[] {
  const q = query.trim().toLowerCase();
  if (!q) return POPULAR_PLACES.slice(0, 6);
  return POPULAR_PLACES.filter(
    (p) => p.label.toLowerCase().includes(q) || p.region.toLowerCase().includes(q),
  ).slice(0, 6);
}

export async function searchLocationsLive(query: string, signal?: AbortSignal): Promise<GeoPlace[]> {
  const trimmed = query.trim();
  const localMatches = filterLocalPlaces(trimmed);
  if (trimmed.length < 2) return localMatches;

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(trimmed)}&limit=6&addressdetails=1`;
    const res = await fetch(url, {
      signal,
      headers: {
        Accept: 'application/json',
      },
    });
    if (!res.ok) return localMatches;
    const rows = (await res.json()) as Array<{
      display_name?: string;
      name?: string;
      lat?: string;
      lon?: string;
      address?: {
        city?: string;
        town?: string;
        village?: string;
        state?: string;
        country?: string;
      };
    }>;

    const remote: GeoPlace[] = rows
      .filter((r) => r.lat && r.lon)
      .map((r) => {
        const lat = Number(Number(r.lat).toFixed(4));
        const lon = Number(Number(r.lon).toFixed(4));
        const shortName =
          r.name ||
          r.address?.city ||
          r.address?.town ||
          r.address?.village ||
          (r.display_name ? r.display_name.split(',')[0] : trimmed);
        const country = r.address?.country ?? '';
        const label = country && !shortName.includes(country) ? `${shortName}, ${country}` : shortName;
        const region = r.display_name ?? label;
        return { label, region, lat, lon };
      });

    if (remote.length === 0) return localMatches;

    // Deduplicate by label
    const seen = new Set<string>();
    return [...remote, ...localMatches].filter((item) => {
      const k = item.label.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    }).slice(0, 6);
  } catch {
    return localMatches;
  }
}
