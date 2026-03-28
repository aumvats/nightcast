'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Location, NightForecast } from '@/types';
import { LocationSearch } from '@/components/location/LocationSearch';
import { ForecastWeekView } from '@/components/forecast/ForecastWeekView';
import { WeatherBanner } from '@/components/dashboard/WeatherBanner';
import { Spinner } from '@/components/ui/Spinner';
import { fetchWeather } from '@/lib/api/openmeteo';
import { getLastLocation, setLastLocation } from '@/lib/api/nominatim';
import { getMoonWithRiseSet, getAllVisibleObjects } from '@/lib/astronomy';
import { computeNightScores, getNightHours, generateHighlight } from '@/lib/scoring';

export default function ForecastPage() {
  const [location, setLocation] = useState<Location | null>(null);
  const [nights, setNights] = useState<NightForecast[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [weatherUnavailable, setWeatherUnavailable] = useState(false);

  const loadForecast = useCallback(async (loc: Location) => {
    setIsLoading(true);
    setWeatherUnavailable(false);
    try {
      const weather = await fetchWeather(loc.lat, loc.lon);

      if (!weather || weather.daily.length === 0) {
        setWeatherUnavailable(true);
        setNights([]);
        return;
      }

      const forecastNights: NightForecast[] = [];

      for (let i = 0; i < weather.daily.length - 1; i++) {
        const day = weather.daily[i];
        const nextDay = weather.daily[i + 1];
        const date = new Date(day.date + 'T22:00:00');

        const moon = getMoonWithRiseSet(date, loc.lat, loc.lon);
        const objects = getAllVisibleObjects(date, loc.lat, loc.lon);

        const nightHours = getNightHours(weather.hourly, day.sunset, nextDay.sunrise);
        const scores = nightHours.length > 0
          ? computeNightScores(weather.hourly, day.sunset, nextDay.sunrise)
          : null;

        const highlight = generateHighlight(
          scores,
          moon.illumination,
          moon.set ? new Date(moon.set) : null,
          new Date(day.sunset)
        );

        forecastNights.push({
          date: day.date,
          sunset: day.sunset,
          sunrise: nextDay.sunrise,
          scores,
          moon,
          highlight,
          hourlySlots: nightHours,
          objects,
        });
      }

      setNights(forecastNights);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleLocationSelect = useCallback((loc: Location) => {
    setLocation(loc);
    setLastLocation(loc);
    loadForecast(loc);
  }, [loadForecast]);

  useEffect(() => {
    const saved = getLastLocation();
    if (saved) {
      setLocation(saved);
      loadForecast(saved);
    }
  }, [loadForecast]);

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="animate-fade-in">
        <h1 className="font-heading text-[28px] font-bold text-foreground mb-2 tracking-tight">7-Day Stargazing Forecast</h1>
        <p className="text-sm text-muted mb-6">Find the best night to observe this week</p>
      </div>

      <div className="max-w-md mb-6 animate-slide-up" style={{ animationDelay: '60ms' }}>
        <LocationSearch
          onLocationSelect={handleLocationSelect}
          initialValue={location?.name ?? ''}
        />
      </div>

      {location && (
        <p className="text-sm text-muted mb-5">
          Forecast for <span className="text-foreground font-medium">{location.name}</span>
        </p>
      )}

      <WeatherBanner visible={weatherUnavailable} />

      {isLoading && (
        <div className="flex flex-col items-center justify-center py-20 gap-4 animate-fade-in">
          <Spinner size="lg" />
          <p className="text-muted text-sm">Computing 7-night forecast...</p>
        </div>
      )}

      {!isLoading && !location && (
        <div className="text-center py-20 animate-fade-in">
          <p className="text-muted">Enter a location to see your 7-day stargazing forecast</p>
        </div>
      )}

      {!isLoading && nights.length > 0 && (
        <div className="animate-slide-up" style={{ animationDelay: '100ms' }}>
          <ForecastWeekView nights={nights} />
        </div>
      )}
    </div>
  );
}
