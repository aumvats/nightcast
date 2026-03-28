'use client';

import type { Location } from '@/types';

interface LocationSuggestionsProps {
  suggestions: Location[];
  onSelect: (location: Location) => void;
}

export function LocationSuggestions({ suggestions, onSelect }: LocationSuggestionsProps) {
  return (
    <ul className="absolute top-full left-0 right-0 mt-1.5 bg-surface border border-border rounded-[10px] shadow-xl shadow-black/30 z-50 overflow-hidden animate-scale-in">
      {suggestions.map((location, i) => (
        <li key={`${location.lat}-${location.lon}-${i}`}>
          <button
            onClick={() => onSelect(location)}
            className="w-full text-left px-4 py-3 hover:bg-border/40 transition-colors duration-150 cursor-pointer"
          >
            <div className="text-sm text-foreground font-medium">{location.name}</div>
            <div className="text-xs text-muted truncate mt-0.5">{location.displayName}</div>
          </button>
        </li>
      ))}
    </ul>
  );
}
