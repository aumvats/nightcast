import type { MoonData, PlanetData, MessierObject, CelestialObject, Planet } from '@/types';

// ---- Constants ----
const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;
const SYNODIC_MONTH = 29.530588853;
const J2000 = 2451545.0; // Julian date of J2000.0 epoch

// ---- Julian Date ----
export function julianDate(date: Date): number {
  const y = date.getUTCFullYear();
  const m = date.getUTCMonth() + 1;
  const d = date.getUTCDate() + date.getUTCHours() / 24 + date.getUTCMinutes() / 1440 + date.getUTCSeconds() / 86400;

  let yr = y;
  let mo = m;
  if (mo <= 2) {
    yr -= 1;
    mo += 12;
  }
  const A = Math.floor(yr / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (yr + 4716)) + Math.floor(30.6001 * (mo + 1)) + d + B - 1524.5;
}

function daysSinceJ2000(date: Date): number {
  return julianDate(date) - J2000;
}

function centuriesSinceJ2000(date: Date): number {
  return daysSinceJ2000(date) / 36525.0;
}

// ---- Angle utilities ----
function normalize360(deg: number): number {
  let r = deg % 360;
  if (r < 0) r += 360;
  return r;
}

function sinD(deg: number): number { return Math.sin(deg * DEG); }
function cosD(deg: number): number { return Math.cos(deg * DEG); }
function tanD(deg: number): number { return Math.tan(deg * DEG); }
function asinD(x: number): number { return Math.asin(x) * RAD; }
function acosD(x: number): number { return Math.acos(Math.max(-1, Math.min(1, x))) * RAD; }
function atan2D(y: number, x: number): number { return Math.atan2(y, x) * RAD; }

// ---- Local Sidereal Time ----
function localSiderealTime(date: Date, lonDeg: number): number {
  const d = daysSinceJ2000(date);
  const lst = normalize360(280.46061837 + 360.98564736629 * d + lonDeg);
  return lst;
}

// ---- RA/Dec to Alt/Az ----
export function raDecToAltAz(
  raDeg: number,
  decDeg: number,
  latDeg: number,
  lonDeg: number,
  date: Date
): { altitude: number; azimuth: number } {
  const lst = localSiderealTime(date, lonDeg);
  const ha = normalize360(lst - raDeg);

  const sinAlt = sinD(decDeg) * sinD(latDeg) + cosD(decDeg) * cosD(latDeg) * cosD(ha);
  const altitude = asinD(sinAlt);

  const cosAz = (sinD(decDeg) - sinD(altitude) * sinD(latDeg)) / (cosD(altitude) * cosD(latDeg));
  let azimuth = acosD(cosAz);
  if (sinD(ha) > 0) azimuth = 360 - azimuth;

  return { altitude, azimuth };
}

// ---- Rise/Set time finder ----
function findRiseSetTime(
  raDeg: number,
  decDeg: number,
  latDeg: number,
  lonDeg: number,
  date: Date,
  findRise: boolean
): Date | null {
  // Standard altitude for rise/set (refraction corrected)
  const h0 = -0.8333; // degrees

  const cosH0 = (sinD(h0) - sinD(latDeg) * sinD(decDeg)) / (cosD(latDeg) * cosD(decDeg));
  if (cosH0 > 1) return null; // never rises
  if (cosH0 < -1) return null; // never sets (circumpolar)

  const H0 = acosD(cosH0); // hour angle at rise/set in degrees
  // Use UTC constructors so LST and result Date stay consistent regardless of user timezone
  const lst = localSiderealTime(new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 12, 0, 0)), lonDeg);

  let hourAngle: number;
  if (findRise) {
    hourAngle = normalize360(raDeg - H0 - lst) * 24 / 360;
  } else {
    hourAngle = normalize360(raDeg + H0 - lst) * 24 / 360;
  }

  if (hourAngle > 24) hourAngle -= 24;

  // Use UTC midnight as base so hourAngle (in UT hours) maps correctly
  const result = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
  result.setTime(result.getTime() + hourAngle * 3600000);
  return result;
}

// ---- Moon Phase (Jean Meeus simplified) ----
export function getMoonPhase(date: Date): MoonData {
  const d = daysSinceJ2000(date);

  // Mean elongation of moon
  const D = normalize360(297.8501921 + 12.19074912 * d);
  // Sun's mean anomaly
  const M = normalize360(357.5291092 + 0.98560028 * d);
  // Moon's mean anomaly
  const Mp = normalize360(134.9633964 + 13.06499295 * d);

  // Moon phase angle (simplified)
  const phaseAngle = normalize360(
    180 - D
    - 6.289 * sinD(Mp)
    + 2.100 * sinD(M)
    - 1.274 * sinD(2 * D - Mp)
    - 0.658 * sinD(2 * D)
    - 0.214 * sinD(2 * Mp)
    - 0.110 * sinD(D)
  );

  const illumination = (1 + cosD(phaseAngle)) / 2;

  // Age in days (approximate from mean elongation)
  const ageDays = normalize360(D) / 360 * SYNODIC_MONTH;

  // Phase name
  let phase: string;
  if (ageDays < 1.85) phase = 'New Moon';
  else if (ageDays < 5.53) phase = 'Waxing Crescent';
  else if (ageDays < 9.22) phase = 'First Quarter';
  else if (ageDays < 12.91) phase = 'Waxing Gibbous';
  else if (ageDays < 16.61) phase = 'Full Moon';
  else if (ageDays < 20.30) phase = 'Waning Gibbous';
  else if (ageDays < 23.99) phase = 'Last Quarter';
  else if (ageDays < 27.68) phase = 'Waning Crescent';
  else phase = 'New Moon';

  return {
    phase,
    illumination: Math.round(illumination * 100),
    ageDays: Math.round(ageDays * 10) / 10,
    rise: null,
    set: null,
  };
}

// ---- Moon RA/Dec (simplified) ----
function getMoonRaDec(date: Date): { ra: number; dec: number } {
  const d = daysSinceJ2000(date);
  const T = d / 36525.0;

  // Fundamental arguments (degrees)
  const Lp = normalize360(218.3164477 + 481267.88123421 * T); // mean longitude
  const D = normalize360(297.8501921 + 445267.1114034 * T);   // mean elongation
  const M = normalize360(357.5291092 + 35999.0502909 * T);    // sun mean anomaly
  const Mp = normalize360(134.9633964 + 477198.8675055 * T);  // moon mean anomaly
  const F = normalize360(93.2720950 + 483202.0175233 * T);    // argument of latitude

  // Ecliptic longitude
  let lambda = Lp
    + 6.289 * sinD(Mp)
    - 1.274 * sinD(2 * D - Mp)
    + 0.658 * sinD(2 * D)
    + 0.214 * sinD(2 * Mp)
    - 0.186 * sinD(M)
    - 0.114 * sinD(2 * F);

  // Ecliptic latitude
  let beta = 5.128 * sinD(F)
    + 0.281 * sinD(Mp + F)
    + 0.278 * sinD(Mp - F)
    + 0.173 * sinD(2 * D - F);

  lambda = normalize360(lambda);

  // Obliquity of ecliptic
  const eps = 23.4393 - 0.0000004 * d;

  // Convert to RA/Dec
  const ra = normalize360(atan2D(sinD(lambda) * cosD(eps) - tanD(beta) * sinD(eps), cosD(lambda)));
  const dec = asinD(sinD(beta) * cosD(eps) + cosD(beta) * sinD(eps) * sinD(lambda));

  return { ra, dec };
}

export function getMoonRiseSet(date: Date, lat: number, lon: number): { rise: Date | null; set: Date | null } {
  const moonPos = getMoonRaDec(date);
  const rise = findRiseSetTime(moonPos.ra, moonPos.dec, lat, lon, date, true);
  const set = findRiseSetTime(moonPos.ra, moonPos.dec, lat, lon, date, false);
  return { rise, set };
}

export function getMoonWithRiseSet(date: Date, lat: number, lon: number): MoonData {
  const moon = getMoonPhase(date);
  const riseSet = getMoonRiseSet(date, lat, lon);
  return { ...moon, ...riseSet };
}

// ---- Planet Orbital Elements (Paul Schlyter method) ----
interface OrbitalElements {
  N: number; // Longitude of ascending node
  i: number; // Inclination
  w: number; // Argument of perihelion
  a: number; // Semi-major axis (AU)
  e: number; // Eccentricity
  M: number; // Mean anomaly
}

function getPlanetElements(planet: Planet, d: number): OrbitalElements {
  switch (planet) {
    case 'Mercury':
      return {
        N: normalize360(48.3313 + 3.24587e-5 * d),
        i: 7.0047 + 5.00e-8 * d,
        w: normalize360(29.1241 + 1.01444e-5 * d),
        a: 0.387098,
        e: 0.205635 + 5.59e-10 * d,
        M: normalize360(168.6562 + 4.0923344368 * d),
      };
    case 'Venus':
      return {
        N: normalize360(76.6799 + 2.46590e-5 * d),
        i: 3.3946 + 2.75e-8 * d,
        w: normalize360(54.8910 + 1.38374e-5 * d),
        a: 0.723330,
        e: 0.006773 - 1.302e-9 * d,
        M: normalize360(48.0052 + 1.6021302244 * d),
      };
    case 'Mars':
      return {
        N: normalize360(49.5574 + 2.11081e-5 * d),
        i: 1.8497 - 1.78e-8 * d,
        w: normalize360(286.5016 + 2.92961e-5 * d),
        a: 1.523688,
        e: 0.093405 + 2.516e-9 * d,
        M: normalize360(18.6021 + 0.5240207766 * d),
      };
    case 'Jupiter':
      return {
        N: normalize360(100.4542 + 2.76854e-5 * d),
        i: 1.3030 - 1.557e-7 * d,
        w: normalize360(273.8777 + 1.64505e-5 * d),
        a: 5.20256,
        e: 0.048498 + 4.469e-9 * d,
        M: normalize360(19.8950 + 0.0830853001 * d),
      };
    case 'Saturn':
      return {
        N: normalize360(113.6634 + 2.38980e-5 * d),
        i: 2.4886 - 1.081e-7 * d,
        w: normalize360(339.3939 + 2.97661e-5 * d),
        a: 9.55475,
        e: 0.055546 - 9.499e-9 * d,
        M: normalize360(316.9670 + 0.0334442282 * d),
      };
  }
}

function getEarthElements(d: number): OrbitalElements {
  return {
    N: 0,
    i: 0,
    w: normalize360(282.9404 + 4.70935e-5 * d),
    a: 1.000000,
    e: 0.016709 - 1.151e-9 * d,
    M: normalize360(356.0470 + 0.9856002585 * d),
  };
}

function solveKepler(M: number, e: number): number {
  // Solve Kepler's equation: E - e*sin(E) = M
  let E = M + e * RAD * sinD(M) * (1 + e * cosD(M));
  for (let i = 0; i < 10; i++) {
    const dE = (E - e * RAD * sinD(E) - M) / (1 - e * cosD(E));
    E -= dE;
    if (Math.abs(dE) < 1e-6) break;
  }
  return E;
}

function heliocentricCoords(elements: OrbitalElements): { x: number; y: number; z: number } {
  const E = solveKepler(elements.M, elements.e);
  const xv = elements.a * (cosD(E) - elements.e);
  const yv = elements.a * Math.sqrt(1 - elements.e * elements.e) * sinD(E);

  const v = atan2D(yv, xv); // true anomaly
  const r = Math.sqrt(xv * xv + yv * yv); // distance

  const lon = v + elements.w;

  const xh = r * (cosD(elements.N) * cosD(lon) - sinD(elements.N) * sinD(lon) * cosD(elements.i));
  const yh = r * (sinD(elements.N) * cosD(lon) + cosD(elements.N) * sinD(lon) * cosD(elements.i));
  const zh = r * sinD(lon) * sinD(elements.i);

  return { x: xh, y: yh, z: zh };
}

// Approximate planet magnitude
function getPlanetMagnitude(planet: Planet): number {
  const mags: Record<Planet, number> = {
    Mercury: -0.4,
    Venus: -4.1,
    Mars: -1.0,
    Jupiter: -2.2,
    Saturn: 0.4,
  };
  return mags[planet];
}

export function getPlanetPosition(planet: Planet, date: Date, lat: number, lon: number): PlanetData {
  const d = daysSinceJ2000(date);

  const planetEl = getPlanetElements(planet, d);
  const earthEl = getEarthElements(d);

  const planetHelio = heliocentricCoords(planetEl);
  const earthHelio = heliocentricCoords(earthEl);

  // Geocentric ecliptic coordinates
  const xg = planetHelio.x - earthHelio.x;
  const yg = planetHelio.y - earthHelio.y;
  const zg = planetHelio.z - earthHelio.z;

  // Convert to equatorial
  const eps = 23.4393 - 3.563e-7 * d; // obliquity
  const xe = xg;
  const ye = yg * cosD(eps) - zg * sinD(eps);
  const ze = yg * sinD(eps) + zg * cosD(eps);

  const ra = normalize360(atan2D(ye, xe));
  const dec = asinD(ze / Math.sqrt(xe * xe + ye * ye + ze * ze));

  const { altitude, azimuth } = raDecToAltAz(ra, dec, lat, lon, date);

  const rise = findRiseSetTime(ra, dec, lat, lon, date, true);
  const set = findRiseSetTime(ra, dec, lat, lon, date, false);

  return {
    name: planet,
    altitude: Math.round(altitude * 10) / 10,
    azimuth: Math.round(azimuth * 10) / 10,
    magnitude: getPlanetMagnitude(planet),
    rise,
    set,
    isVisible: altitude > 0,
  };
}

// ---- Messier Object Catalog (top 10) ----
export const MESSIER_CATALOG: MessierObject[] = [
  { id: 'M42', name: 'Orion Nebula', type: 'Nebula', magnitude: 4.0, ra: 5.588, dec: -5.39 },
  { id: 'M45', name: 'Pleiades', type: 'Open Cluster', magnitude: 1.6, ra: 3.787, dec: 24.12 },
  { id: 'M31', name: 'Andromeda Galaxy', type: 'Galaxy', magnitude: 3.4, ra: 0.712, dec: 41.27 },
  { id: 'M44', name: 'Beehive Cluster', type: 'Open Cluster', magnitude: 3.1, ra: 8.667, dec: 19.67 },
  { id: 'M13', name: 'Hercules Cluster', type: 'Globular Cluster', magnitude: 5.8, ra: 16.695, dec: 36.46 },
  { id: 'M57', name: 'Ring Nebula', type: 'Planetary Nebula', magnitude: 8.8, ra: 18.893, dec: 33.03 },
  { id: 'M27', name: 'Dumbbell Nebula', type: 'Planetary Nebula', magnitude: 7.5, ra: 19.993, dec: 22.72 },
  { id: 'M51', name: 'Whirlpool Galaxy', type: 'Galaxy', magnitude: 8.4, ra: 13.498, dec: 47.20 },
  { id: 'M81', name: "Bode's Galaxy", type: 'Galaxy', magnitude: 6.9, ra: 9.926, dec: 69.07 },
  { id: 'M1', name: 'Crab Nebula', type: 'Supernova Remnant', magnitude: 8.4, ra: 5.576, dec: 22.01 },
];

export function getMessierVisibility(
  obj: MessierObject,
  date: Date,
  lat: number,
  lon: number
): { altitude: number; azimuth: number; isVisible: boolean } {
  const raDeg = obj.ra * 15; // convert hours to degrees
  const { altitude, azimuth } = raDecToAltAz(raDeg, obj.dec, lat, lon, date);
  return {
    altitude: Math.round(altitude * 10) / 10,
    azimuth: Math.round(azimuth * 10) / 10,
    isVisible: altitude > 10, // need >10° for deep sky
  };
}

// ---- Get all visible objects for a given time ----
const PLANETS: Planet[] = ['Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn'];

export function getAllVisibleObjects(date: Date, lat: number, lon: number): CelestialObject[] {
  const objects: CelestialObject[] = [];

  // Planets
  for (const planet of PLANETS) {
    const data = getPlanetPosition(planet, date, lat, lon);
    objects.push({
      id: planet.toLowerCase(),
      name: planet,
      type: 'planet',
      magnitude: data.magnitude,
      altitude: data.altitude,
      azimuth: data.azimuth,
      rise: data.rise,
      set: data.set,
      isVisible: data.isVisible,
    });
  }

  // Messier objects
  for (const obj of MESSIER_CATALOG) {
    const vis = getMessierVisibility(obj, date, lat, lon);
    const rise = findRiseSetTime(obj.ra * 15, obj.dec, lat, lon, date, true);
    const set = findRiseSetTime(obj.ra * 15, obj.dec, lat, lon, date, false);
    objects.push({
      id: obj.id.toLowerCase(),
      name: `${obj.id} — ${obj.name}`,
      type: 'messier',
      magnitude: obj.magnitude,
      altitude: vis.altitude,
      azimuth: vis.azimuth,
      rise,
      set,
      isVisible: vis.isVisible,
      description: obj.type,
    });
  }

  // Sort: visible first, then by brightness (lower magnitude = brighter)
  objects.sort((a, b) => {
    if (a.isVisible && !b.isVisible) return -1;
    if (!a.isVisible && b.isVisible) return 1;
    return a.magnitude - b.magnitude;
  });

  return objects;
}
