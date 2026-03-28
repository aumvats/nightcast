import type { NightScores } from '@/types';
import { Card } from '@/components/ui/Card';

interface ScoreBreakdownProps {
  scores: NightScores | null;
}

function ScoreBar({ label, value, icon, delay }: { label: string; value: number | null; icon: string; delay: number }) {
  const color =
    value === null ? '#1E2A42' :
    value >= 70 ? '#10B981' :
    value >= 40 ? '#F59E0B' : '#EF4444';

  return (
    <div className="flex items-center gap-3">
      <span className="text-base w-6 text-center">{icon}</span>
      <div className="flex-1">
        <div className="flex justify-between text-sm mb-1.5">
          <span className="text-muted">{label}</span>
          <span className="text-foreground font-semibold tabular-nums">{value !== null ? `${value}%` : '—'}</span>
        </div>
        <div className="h-1.5 bg-border/50 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bar-fill-origin animate-bar-fill"
            style={{
              width: value !== null ? `${value}%` : '0%',
              backgroundColor: color,
              animationDelay: `${delay}ms`,
            }}
          />
        </div>
      </div>
    </div>
  );
}

export function ScoreBreakdown({ scores }: ScoreBreakdownProps) {
  return (
    <Card>
      <h3 className="font-heading font-semibold text-foreground mb-4 text-[18px]">Sky Quality Breakdown</h3>
      <div className="space-y-4">
        <ScoreBar
          label="Cloud Cover"
          value={scores?.cloud ?? null}
          icon="☁️"
          delay={0}
        />
        <ScoreBar
          label="Transparency"
          value={scores?.transparency ?? null}
          icon="💎"
          delay={120}
        />
        <ScoreBar
          label="Stability (Seeing)"
          value={scores?.stability ?? null}
          icon="🌊"
          delay={240}
        />
      </div>
    </Card>
  );
}
