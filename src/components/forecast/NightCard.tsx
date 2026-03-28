'use client';

import type { NightForecast } from '@/types';
import { Card } from '@/components/ui/Card';
import { StarRating } from '@/components/dashboard/StarRating';
import { cn } from '@/lib/utils';

interface NightCardProps {
  night: NightForecast;
  isSelected: boolean;
  onClick: () => void;
}

function formatDayName(dateStr: string): string {
  const d = new Date(dateStr + 'T12:00:00');
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  if (d.toDateString() === today.toDateString()) return 'Tonight';
  if (d.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
  return d.toLocaleDateString('en-US', { weekday: 'short' });
}

function formatDateShort(dateStr: string): string {
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function MoonPhaseSmall({ illumination }: { illumination: number }) {
  const fill = illumination / 100;
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4">
      <circle cx="8" cy="8" r="7" fill="#F5A623" opacity={0.25 + fill * 0.75} />
    </svg>
  );
}

export function NightCard({ night, isSelected, onClick }: NightCardProps) {
  return (
    <Card
      className={cn(
        'cursor-pointer transition-all duration-200 hover:border-primary/40 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/10',
        isSelected && 'border-primary ring-1 ring-primary/30 -translate-y-0.5 shadow-lg shadow-primary/10'
      )}
    >
      <button onClick={onClick} className="w-full text-left cursor-pointer">
        <div className="flex items-center justify-between mb-3">
          <div>
            <div className="font-heading font-semibold text-foreground text-sm">
              {formatDayName(night.date)}
            </div>
            <div className="text-[11px] text-muted mt-0.5">{formatDateShort(night.date)}</div>
          </div>
          <MoonPhaseSmall illumination={night.moon.illumination} />
        </div>

        <StarRating stars={night.scores?.stars ?? null} size="sm" />

        <p className="text-[11px] text-muted mt-2.5 line-clamp-1 leading-relaxed">{night.highlight}</p>
      </button>
    </Card>
  );
}
