import type { HourlySlot, NightScores } from '@/types';
import { clamp } from './utils';

/**
 * Extract night hours (sunset to sunrise) from hourly data.
 * sunsetIso and sunriseIso are ISO 8601 date-time strings.
 */
export function getNightHours(
  hourly: HourlySlot[],
  sunsetIso: string,
  sunriseIso: string
): HourlySlot[] {
  const sunsetTime = new Date(sunsetIso).getTime();
  const sunriseTime = new Date(sunriseIso).getTime();

  return hourly.filter((h) => {
    const t = new Date(h.time).getTime();
    return t >= sunsetTime && t <= sunriseTime;
  });
}

/**
 * Cloud score: 0 (total overcast) → 100 (perfectly clear).
 * Uses weighted average of cloud layers (low=1.0, mid=1.2, high=1.5)
 * because high-altitude clouds degrade deep-sky observations more.
 */
export function cloudScore(hours: HourlySlot[]): number {
  if (hours.length === 0) return 0;

  let totalPenalty = 0;
  for (const h of hours) {
    // Weighted cloud cover: high clouds are worse for astronomy
    const weighted = (h.cloudLow * 1.0 + h.cloudMid * 1.2 + h.cloudHigh * 1.5) / 3.7;
    totalPenalty += weighted;
  }

  const avgPenalty = totalPenalty / hours.length;
  return clamp(Math.round(100 - avgPenalty), 0, 100);
}

/**
 * Transparency score: 0 (very hazy) → 100 (crystal clear).
 * Low humidity + moderate wind = good transparency.
 */
export function transparencyScore(hours: HourlySlot[]): number {
  if (hours.length === 0) return 0;

  let total = 0;
  for (const h of hours) {
    // Humidity penalty: above 70% is bad, below 40% is great
    const humidityFactor = clamp((100 - h.humidity) / 60 * 100, 0, 100);

    // Wind bonus up to ~15 km/h (clears haze), penalty above 30 km/h
    let windFactor = 70;
    if (h.windSpeed < 15) windFactor = 60 + h.windSpeed * 2.67;
    else if (h.windSpeed > 30) windFactor = clamp(100 - (h.windSpeed - 30) * 2, 0, 100);

    total += (humidityFactor * 0.7 + windFactor * 0.3);
  }

  return clamp(Math.round(total / hours.length), 0, 100);
}

/**
 * Stability (seeing) score: 0 (terrible seeing) → 100 (rock steady).
 * Low wind gusts + stable temperatures = good seeing.
 */
export function stabilityScore(hours: HourlySlot[]): number {
  if (hours.length === 0) return 0;

  // Temperature range across the night
  const temps = hours.map((h) => h.temp);
  const tempRange = Math.max(...temps) - Math.min(...temps);
  const tempFactor = clamp(100 - tempRange * 8, 0, 100); // >12.5°C range = 0

  // Wind gust average
  const avgGusts = hours.reduce((s, h) => s + h.windGusts, 0) / hours.length;
  const gustFactor = clamp(100 - avgGusts * 3, 0, 100); // >33 km/h gusts = 0

  return clamp(Math.round(tempFactor * 0.4 + gustFactor * 0.6), 0, 100);
}

/**
 * Overall star rating: 1–5 stars.
 * Weighted: cloud 50%, transparency 30%, stability 20%.
 */
export function starRating(cloud: number, transparency: number, stability: number): number {
  const score = cloud * 0.5 + transparency * 0.3 + stability * 0.2;
  if (score >= 85) return 5;
  if (score >= 70) return 4;
  if (score >= 50) return 3;
  if (score >= 30) return 2;
  return 1;
}

/**
 * Compute all night scores from hourly weather data.
 */
export function computeNightScores(
  hourly: HourlySlot[],
  sunsetIso: string,
  sunriseIso: string
): NightScores {
  const nightHours = getNightHours(hourly, sunsetIso, sunriseIso);
  const cloud = cloudScore(nightHours);
  const transparency = transparencyScore(nightHours);
  const stability = stabilityScore(nightHours);
  const stars = starRating(cloud, transparency, stability);

  return { cloud, transparency, stability, stars };
}

/**
 * Generate a highlight phrase for a night forecast card.
 */
export function generateHighlight(
  scores: NightScores | null,
  moonIllumination: number,
  moonSetTime: Date | null,
  sunsetTime: Date
): string {
  if (!scores) return 'Weather data unavailable';

  const parts: string[] = [];

  if (scores.stars >= 4) {
    parts.push('Excellent conditions');
  } else if (scores.stars >= 3) {
    parts.push('Good conditions');
  }

  if (moonIllumination < 10) {
    parts.push('Moonless night');
  } else if (moonSetTime && moonSetTime.getTime() < sunsetTime.getTime() + 3 * 3600000) {
    parts.push('Moon sets early');
  }

  if (scores.cloud >= 90) {
    parts.push('Clear skies');
  }

  if (parts.length === 0) {
    if (scores.stars <= 2) return 'Poor conditions expected';
    return 'Partly clear';
  }

  return parts.join(' · ');
}
