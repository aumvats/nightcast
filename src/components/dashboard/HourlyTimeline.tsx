import type { HourlySlot } from '@/types';
import { Card } from '@/components/ui/Card';

interface HourlyTimelineProps {
  hours: HourlySlot[];
  sunsetTime?: string;
  sunriseTime?: string;
}

export function HourlyTimeline({ hours, sunsetTime, sunriseTime }: HourlyTimelineProps) {
  if (hours.length === 0) {
    return (
      <Card>
        <h3 className="font-heading font-semibold text-foreground mb-4 text-[18px]">Hourly Cloud Cover</h3>
        <div className="text-sm text-muted text-center py-8">No hourly data available</div>
      </Card>
    );
  }

  const maxBars = 16;
  const displayHours = hours.slice(0, maxBars);

  return (
    <Card>
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-heading font-semibold text-foreground text-[18px]">Hourly Cloud Cover</h3>
        <div className="flex items-center gap-3 text-xs text-muted">
          {sunsetTime && <span>Sunset {formatHour(sunsetTime)}</span>}
          {sunriseTime && <span>Sunrise {formatHour(sunriseTime)}</span>}
        </div>
      </div>

      <div className="flex items-end gap-[3px] h-32">
        {displayHours.map((h, i) => {
          const cover = h.cloudCover;
          const barHeight = Math.max(cover, 3);
          const color = cover <= 20 ? '#10B981' : cover <= 50 ? '#F59E0B' : '#EF4444';

          return (
            <div
              key={i}
              className="flex-1 flex flex-col items-center gap-1 group relative"
            >
              {/* Tooltip */}
              <div className="absolute bottom-full mb-2 hidden group-hover:block bg-background border border-border rounded-[8px] px-3 py-2 text-xs text-foreground whitespace-nowrap z-10 shadow-lg shadow-black/20">
                <div className="font-medium mb-1">{formatHour(h.time)}</div>
                <div className="text-muted">Cloud: <span className="text-foreground">{cover}%</span></div>
                <div className="text-muted">Wind: <span className="text-foreground">{h.windSpeed} km/h</span></div>
                <div className="text-muted">Humidity: <span className="text-foreground">{h.humidity}%</span></div>
              </div>

              {/* Bar */}
              <div className="w-full flex items-end h-24">
                <div
                  className="w-full rounded-t transition-all duration-200 hover:opacity-100 cursor-default"
                  style={{
                    height: `${barHeight}%`,
                    backgroundColor: color,
                    opacity: 0.75,
                    animationDelay: `${i * 40}ms`,
                  }}
                />
              </div>

              {/* Label */}
              <span className="text-[10px] text-muted/70 tabular-nums">
                {formatHourShort(h.time)}
              </span>
            </div>
          );
        })}
      </div>

      <div className="flex justify-between mt-3 text-[11px] text-muted">
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-success" />
          <span>Clear</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-warning" />
          <span>Partly cloudy</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-error" />
          <span>Overcast</span>
        </div>
      </div>
    </Card>
  );
}

function formatHour(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  } catch {
    return iso;
  }
}

function formatHourShort(iso: string): string {
  try {
    const d = new Date(iso);
    const h = d.getHours();
    return h === 0 ? '12a' : h < 12 ? `${h}a` : h === 12 ? '12p' : `${h - 12}p`;
  } catch {
    return '';
  }
}
