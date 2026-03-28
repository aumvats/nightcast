'use client';

import type { NightForecast } from '@/types';
import { Card } from '@/components/ui/Card';
import { StarRating } from '@/components/dashboard/StarRating';
import { ScoreBreakdown } from '@/components/dashboard/ScoreBreakdown';
import { HourlyTimeline } from '@/components/dashboard/HourlyTimeline';
import { MoonCard } from '@/components/dashboard/MoonCard';
import { WhatToSeeList } from '@/components/dashboard/WhatToSeeList';
import { formatDateLong } from '@/lib/utils';

interface NightDetailDrawerProps {
  night: NightForecast;
  onClose: () => void;
}

export function NightDetailDrawer({ night, onClose }: NightDetailDrawerProps) {
  const dateLabel = formatDateLong(new Date(night.date + 'T12:00:00'));

  return (
    <div className="mt-6 border-t border-border/70 pt-6 animate-slide-up">
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-heading text-[22px] font-semibold text-foreground">{dateLabel}</h2>
        <button
          onClick={onClose}
          aria-label="Close detail view"
          className="text-muted hover:text-foreground transition-all duration-200 cursor-pointer p-1.5 rounded-[6px] hover:bg-border/30"
        >
          <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </button>
      </div>

      <div className="grid gap-4">
        <Card className="flex items-center justify-center py-8">
          <StarRating stars={night.scores?.stars ?? null} size="lg" />
        </Card>

        <div className="grid md:grid-cols-2 gap-4">
          <ScoreBreakdown scores={night.scores} />
          <MoonCard moon={night.moon} />
        </div>

        <HourlyTimeline
          hours={night.hourlySlots}
          sunsetTime={night.sunset}
          sunriseTime={night.sunrise}
        />

        <WhatToSeeList objects={night.objects} />
      </div>
    </div>
  );
}
