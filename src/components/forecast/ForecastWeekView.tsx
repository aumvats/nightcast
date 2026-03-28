'use client';

import { useState } from 'react';
import type { NightForecast } from '@/types';
import { NightCard } from './NightCard';
import { NightDetailDrawer } from './NightDetailDrawer';

interface ForecastWeekViewProps {
  nights: NightForecast[];
}

export function ForecastWeekView({ nights }: ForecastWeekViewProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  if (nights.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted">No forecast data available</p>
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3">
        {nights.map((night, i) => (
          <NightCard
            key={night.date}
            night={night}
            isSelected={selectedIndex === i}
            onClick={() => setSelectedIndex(selectedIndex === i ? null : i)}
          />
        ))}
      </div>

      {selectedIndex !== null && nights[selectedIndex] && (
        <NightDetailDrawer
          night={nights[selectedIndex]}
          onClose={() => setSelectedIndex(null)}
        />
      )}
    </div>
  );
}
