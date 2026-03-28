'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import type { Location } from '@/types';
import { geocode, parseCoordinates } from '@/lib/api/nominatim';
import { LocationSuggestions } from './LocationSuggestions';

interface LocationSearchProps {
  onLocationSelect: (location: Location) => void;
  initialValue?: string;
  size?: 'default' | 'large';
}

export function LocationSearch({ onLocationSelect, initialValue = '', size = 'default' }: LocationSearchProps) {
  const [query, setQuery] = useState(initialValue);
  const [suggestions, setSuggestions] = useState<Location[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleSearch = useCallback(async (value: string) => {
    if (value.length < 2) {
      setSuggestions([]);
      return;
    }

    // Check if it's a coordinate pair
    const coords = parseCoordinates(value);
    if (coords) {
      const location: Location = {
        name: `${coords.lat.toFixed(4)}, ${coords.lon.toFixed(4)}`,
        displayName: `Coordinates: ${coords.lat}, ${coords.lon}`,
        lat: coords.lat,
        lon: coords.lon,
      };
      setSuggestions([location]);
      setShowSuggestions(true);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const results = await geocode(value);
      setSuggestions(results);
      setShowSuggestions(results.length > 0);
      if (results.length === 0 && value.length >= 3) {
        setError('No locations found. Try entering coordinates (e.g., 40.71, -74.01).');
      }
    } catch {
      setError('Location search unavailable. Enter coordinates (e.g., 40.71, -74.01).');
      setSuggestions([]);
    }
    setIsLoading(false);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    setError(null);

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => handleSearch(value), 300);
  };

  const handleSelect = (location: Location) => {
    setQuery(location.name);
    setShowSuggestions(false);
    setSuggestions([]);
    onLocationSelect(location);
  };

  const handleGeolocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation not supported by your browser.');
      return;
    }

    setIsLoading(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location: Location = {
          name: 'Current Location',
          displayName: `${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}`,
          lat: position.coords.latitude,
          lon: position.coords.longitude,
        };
        setQuery('Current Location');
        setIsLoading(false);
        onLocationSelect(location);
      },
      () => {
        setError('Could not get your location. Please type a city name.');
        setIsLoading(false);
      }
    );
  };

  // Close suggestions on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isLarge = size === 'large';

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative flex items-center">
        <svg
          className={`absolute text-muted/60 ${isLarge ? 'left-3.5 h-5 w-5' : 'left-3 h-4 w-4'}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          value={query}
          onChange={handleInputChange}
          onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
          placeholder="Enter a city, or coordinates (40.71, -74.01)"
          aria-label="Search location"
          className={`w-full bg-surface border border-border rounded-[10px] text-foreground placeholder:text-muted/60 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/30 transition-all duration-200 ${
            isLarge ? 'pl-11 pr-12 py-3.5 text-base' : 'pl-9 pr-10 py-2.5 text-sm'
          }`}
        />
        <button
          onClick={handleGeolocation}
          disabled={isLoading}
          className={`absolute right-2 text-muted hover:text-accent transition-colors duration-200 cursor-pointer disabled:opacity-50 rounded-[6px] hover:bg-accent/10 ${
            isLarge ? 'p-2' : 'p-1.5'
          }`}
          title="Use my location"
          aria-label="Use my location"
        >
          {isLoading ? (
            <div className="h-4 w-4 animate-spin rounded-full border-[1.5px] border-border/60 border-t-accent" />
          ) : (
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          )}
        </button>
      </div>

      {error && (
        <p className="mt-2 text-sm text-error">{error}</p>
      )}

      {showSuggestions && suggestions.length > 0 && (
        <LocationSuggestions suggestions={suggestions} onSelect={handleSelect} />
      )}
    </div>
  );
}
