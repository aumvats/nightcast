import type { WeatherData, HourlySlot, DailyData } from '@/types';

const CACHE_KEY_PREFIX = 'nc_weather_';
const CACHE_DURATION_MS = 30 * 60 * 1000; // 30 minutes

function getCacheKey(lat: number, lon: number): string {
  return `${CACHE_KEY_PREFIX}${lat.toFixed(2)}_${lon.toFixed(2)}`;
}

function getCached(lat: number, lon: number): WeatherData | null {
  try {
    const raw = localStorage.getItem(getCacheKey(lat, lon));
    if (!raw) return null;
    const data: WeatherData = JSON.parse(raw);
    if (Date.now() - data.fetchedAt > CACHE_DURATION_MS) return null;
    return data;
  } catch {
    return null;
  }
}

function setCache(lat: number, lon: number, data: WeatherData): void {
  try {
    localStorage.setItem(getCacheKey(lat, lon), JSON.stringify(data));
  } catch {
    // localStorage full or unavailable — non-critical
  }
}

export async function fetchWeather(lat: number, lon: number): Promise<WeatherData | null> {
  // Check cache first
  const cached = getCached(lat, lon);
  if (cached) return cached;

  const params = new URLSearchParams({
    latitude: lat.toString(),
    longitude: lon.toString(),
    hourly: [
      'cloud_cover', 'cloud_cover_low', 'cloud_cover_mid', 'cloud_cover_high',
      'relative_humidity_2m', 'wind_speed_10m', 'wind_gusts_10m',
      'temperature_2m', 'precipitation_probability',
    ].join(','),
    daily: 'sunrise,sunset',
    timezone: 'auto',
    forecast_days: '7',
  });

  try {
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
    if (!res.ok) return null;

    const json = await res.json();

    const hourly: HourlySlot[] = json.hourly.time.map((time: string, i: number) => ({
      time,
      cloudCover: json.hourly.cloud_cover[i],
      cloudLow: json.hourly.cloud_cover_low[i],
      cloudMid: json.hourly.cloud_cover_mid[i],
      cloudHigh: json.hourly.cloud_cover_high[i],
      humidity: json.hourly.relative_humidity_2m[i],
      windSpeed: json.hourly.wind_speed_10m[i],
      windGusts: json.hourly.wind_gusts_10m[i],
      temp: json.hourly.temperature_2m[i],
      precipProb: json.hourly.precipitation_probability[i],
    }));

    const daily: DailyData[] = json.daily.time.map((date: string, i: number) => ({
      date,
      sunrise: json.daily.sunrise[i],
      sunset: json.daily.sunset[i],
    }));

    const data: WeatherData = { hourly, daily, fetchedAt: Date.now() };
    setCache(lat, lon, data);
    return data;
  } catch {
    return null;
  }
}
