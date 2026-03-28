'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Location, WeatherData, NightScores, MoonData, CelestialObject, HourlySlot } from '@/types';
import { LocationSearch } from '@/components/location/LocationSearch';
import { StarRating } from '@/components/dashboard/StarRating';
import { ScoreBreakdown } from '@/components/dashboard/ScoreBreakdown';
import { HourlyTimeline } from '@/components/dashboard/HourlyTimeline';
import { MoonCard } from '@/components/dashboard/MoonCard';
import { WhatToSeeList } from '@/components/dashboard/WhatToSeeList';
import { ApodCard } from '@/components/dashboard/ApodCard';
import { WeatherBanner } from '@/components/dashboard/WeatherBanner';
import { fetchWeather } from '@/lib/api/openmeteo';
import { getLastLocation, setLastLocation } from '@/lib/api/nominatim';
import { getMoonWithRiseSet, getAllVisibleObjects } from '@/lib/astronomy';
import { computeNightScores, getNightHours } from '@/lib/scoring';
import { Spinner } from '@/components/ui/Spinner';
import Link from 'next/link';

interface DashboardState {
  scores: NightScores | null;
  moon: MoonData;
  objects: CelestialObject[];
  nightHours: HourlySlot[];
  sunset: string;
  sunrise: string;
  weatherUnavailable: boolean;
}

export default function HomePage() {
  const [location, setLocation] = useState<Location | null>(null);
  const [dashboard, setDashboard] = useState<DashboardState | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const loadDashboard = useCallback(async (loc: Location) => {
    setIsLoading(true);
    try {
      const now = new Date();
      const moon = getMoonWithRiseSet(now, loc.lat, loc.lon);
      const objects = getAllVisibleObjects(now, loc.lat, loc.lon);

      const weather: WeatherData | null = await fetchWeather(loc.lat, loc.lon);

      let scores: NightScores | null = null;
      let nightHours: HourlySlot[] = [];
      let sunset = '';
      let sunrise = '';

      if (weather && weather.daily.length > 0) {
        const todayDaily = weather.daily[0];
        const tomorrowDaily = weather.daily[1] || weather.daily[0];
        sunset = todayDaily.sunset;
        sunrise = tomorrowDaily.sunrise;

        nightHours = getNightHours(weather.hourly, sunset, sunrise);
        scores = nightHours.length > 0 ? computeNightScores(weather.hourly, sunset, sunrise) : null;
      }

      setDashboard({
        scores,
        moon,
        objects,
        nightHours,
        sunset,
        sunrise,
        weatherUnavailable: !weather,
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleLocationSelect = useCallback((loc: Location) => {
    setLocation(loc);
    setLastLocation(loc);
    loadDashboard(loc);
  }, [loadDashboard]);

  useEffect(() => {
    const saved = getLastLocation();
    if (saved) {
      setLocation(saved);
      loadDashboard(saved);
    }
  }, [loadDashboard]);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Hero section */}
      {!dashboard && !isLoading && (
        <div className="text-center py-20 md:py-28 animate-fade-in">
          <h1 className="font-heading text-[28px] md:text-[36px] font-bold text-foreground mb-4 tracking-tight leading-tight">
            Is tonight a good night<br className="hidden sm:block" /> to stargaze?
          </h1>
          <p className="text-muted text-[15px] md:text-base mb-10 max-w-lg mx-auto leading-relaxed">
            Enter your location for an instant sky quality score, hourly conditions, moon info, and what&apos;s visible tonight.
          </p>
          <div className="max-w-md mx-auto animate-slide-up" style={{ animationDelay: '150ms' }}>
            <LocationSearch onLocationSelect={handleLocationSelect} size="large" />
          </div>
        </div>
      )}

      {/* Location bar (once dashboard is shown) */}
      {(dashboard || isLoading) && (
        <div className="mb-8 animate-fade-in">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex-1">
              <LocationSearch
                onLocationSelect={handleLocationSelect}
                initialValue={location?.name ?? ''}
              />
            </div>
          </div>
          {location && (
            <p className="text-sm text-muted">
              Showing conditions for <span className="text-foreground font-medium">{location.name}</span>
              <span className="text-muted/40 ml-2 tabular-nums">({location.lat.toFixed(2)}°, {location.lon.toFixed(2)}°)</span>
            </p>
          )}
        </div>
      )}

      {/* Loading state */}
      {isLoading && (
        <div className="flex flex-col items-center justify-center py-20 gap-4 animate-fade-in">
          <Spinner size="lg" />
          <p className="text-muted text-sm">Analyzing sky conditions...</p>
        </div>
      )}

      {/* Dashboard */}
      {dashboard && !isLoading && (
        <div className="grid gap-4">
          {/* Weather warning banner */}
          <WeatherBanner visible={dashboard.weatherUnavailable} />

          {/* Star rating hero */}
          <div className="bg-surface border border-border rounded-[10px] p-8 text-center animate-slide-up stagger-1">
            <p className="text-xs text-muted uppercase tracking-widest font-medium mb-3">Tonight&apos;s Stargazing Quality</p>
            <StarRating stars={dashboard.scores?.stars ?? null} size="lg" />
            {dashboard.sunset && (
              <p className="text-xs text-muted/70 mt-4 tabular-nums">
                Sunset {formatTimeFromIso(dashboard.sunset)} · Sunrise {formatTimeFromIso(dashboard.sunrise)}
              </p>
            )}
          </div>

          {/* Score breakdown + Moon */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="animate-slide-up stagger-2">
              <ScoreBreakdown scores={dashboard.scores} />
            </div>
            <div className="animate-slide-up stagger-3">
              <MoonCard moon={dashboard.moon} />
            </div>
          </div>

          {/* Hourly timeline */}
          <div className="animate-slide-up stagger-4">
            <HourlyTimeline
              hours={dashboard.nightHours}
              sunsetTime={dashboard.sunset}
              sunriseTime={dashboard.sunrise}
            />
          </div>

          {/* What to see */}
          <div className="animate-slide-up stagger-5">
            <WhatToSeeList objects={dashboard.objects} limit={15} />
          </div>

          {/* Pro upsell */}
          <div className="bg-surface border border-accent/20 rounded-[10px] p-8 text-center animate-slide-up stagger-6">
            <h3 className="font-heading font-semibold text-foreground mb-2 text-[18px]">Plan Your Best Night This Week</h3>
            <p className="text-sm text-muted mb-5 max-w-sm mx-auto">
              Get a 7-day stargazing forecast with hourly detail for each night.
            </p>
            <Link
              href="/auth/signup"
              className="inline-block bg-accent text-background px-6 py-2.5 rounded-[10px] text-sm font-semibold hover:bg-accent/90 transition-all duration-200 active:scale-[0.97] shadow-[0_2px_8px_rgba(245,166,35,0.3)]"
            >
              Unlock 7-Day Forecast — $5/mo
            </Link>
          </div>

          {/* APOD */}
          <div className="animate-slide-up stagger-7">
            <ApodCard />
          </div>
        </div>
      )}
    </div>
  );
}

function formatTimeFromIso(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  } catch {
    return iso;
  }
}
