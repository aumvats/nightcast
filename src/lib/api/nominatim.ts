import type { Location } from '@/types';

const CACHE_KEY_PREFIX = 'nc_geo_';

function getCacheKey(query: string): string {
  return `${CACHE_KEY_PREFIX}${query.toLowerCase().trim()}`;
}

function getCached(query: string): Location[] | null {
  try {
    const raw = localStorage.getItem(getCacheKey(query));
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function setCache(query: string, locations: Location[]): void {
  try {
    localStorage.setItem(getCacheKey(query), JSON.stringify(locations));
  } catch {
    // localStorage full or unavailable — non-critical
  }
}

export async function geocode(query: string): Promise<Location[]> {
  const cached = getCached(query);
  if (cached) return cached;

  try {
    const res = await fetch(`/api/geocode?q=${encodeURIComponent(query)}`);
    if (!res.ok) return [];

    const json = await res.json();
    const locations: Location[] = json.map((item: { display_name: string; lat: string; lon: string; name?: string }) => ({
      name: item.name || item.display_name.split(',')[0],
      displayName: item.display_name,
      lat: parseFloat(item.lat),
      lon: parseFloat(item.lon),
    }));

    setCache(query, locations);
    return locations;
  } catch {
    return [];
  }
}

/**
 * Parse a coordinate string like "40.71, -74.01" into lat/lon.
 * Returns null if the string is not a valid coordinate pair.
 */
export function parseCoordinates(input: string): { lat: number; lon: number } | null {
  const match = input.match(/^(-?\d+\.?\d*)\s*,\s*(-?\d+\.?\d*)$/);
  if (!match) return null;
  const lat = parseFloat(match[1]);
  const lon = parseFloat(match[2]);
  if (lat < -90 || lat > 90 || lon < -180 || lon > 180) return null;
  return { lat, lon };
}

// Save/load last location from localStorage
const LAST_LOCATION_KEY = 'nc_last_location';

export function getLastLocation(): Location | null {
  try {
    const raw = localStorage.getItem(LAST_LOCATION_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function setLastLocation(location: Location): void {
  try {
    localStorage.setItem(LAST_LOCATION_KEY, JSON.stringify(location));
  } catch {
    // non-critical
  }
}
