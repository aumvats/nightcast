export interface Location {
  name: string;
  displayName: string;
  lat: number;
  lon: number;
}

export interface WeatherData {
  hourly: HourlySlot[];
  daily: DailyData[];
  fetchedAt: number;
}

export interface DailyData {
  date: string;
  sunrise: string;
  sunset: string;
}

export interface HourlySlot {
  time: string;
  cloudCover: number;
  cloudLow: number;
  cloudMid: number;
  cloudHigh: number;
  humidity: number;
  windSpeed: number;
  windGusts: number;
  temp: number;
  precipProb: number;
}

export interface MoonData {
  phase: string;
  illumination: number;
  ageDays: number;
  rise: Date | null;
  set: Date | null;
}

export interface PlanetData {
  name: string;
  altitude: number;
  azimuth: number;
  magnitude: number;
  rise: Date | null;
  set: Date | null;
  isVisible: boolean;
}

export interface MessierObject {
  id: string;
  name: string;
  type: string;
  magnitude: number;
  ra: number; // hours
  dec: number; // degrees
}

export interface CelestialObject {
  id: string;
  name: string;
  type: 'planet' | 'messier';
  magnitude: number;
  altitude: number;
  azimuth: number;
  rise: Date | null;
  set: Date | null;
  isVisible: boolean;
  description?: string;
}

export interface NightScores {
  cloud: number;
  transparency: number;
  stability: number;
  stars: number;
}

export interface ApodData {
  title: string;
  explanation: string;
  url: string;
  mediaType: string;
  date: string;
}

export interface NightForecast {
  date: string;
  sunset: string;
  sunrise: string;
  scores: NightScores | null;
  moon: MoonData;
  highlight: string;
  hourlySlots: HourlySlot[];
  objects: CelestialObject[];
}

export type Planet = 'Mercury' | 'Venus' | 'Mars' | 'Jupiter' | 'Saturn';
