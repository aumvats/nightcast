import type { MoonData } from '@/types';
import { Card } from '@/components/ui/Card';
import { formatTime } from '@/lib/utils';

interface MoonCardProps {
  moon: MoonData;
}

function MoonPhaseIcon({ ageDays }: { ageDays: number }) {
  const phase = ageDays / 29.53;
  const isWaxing = phase < 0.5;
  const illuminatedFraction = phase < 0.5 ? phase * 2 : (1 - phase) * 2;

  const cx = 24;
  const cy = 24;
  const r = 20;
  const termX = r * Math.cos(illuminatedFraction * Math.PI);

  return (
    <svg viewBox="0 0 48 48" className="h-16 w-16 shrink-0 drop-shadow-[0_0_12px_rgba(245,166,35,0.3)]">
      <defs>
        <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#F5A623" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#F5A623" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r + 4} fill="url(#moonGlow)" />
      <circle cx={cx} cy={cy} r={r} fill="#F5A623" opacity="0.9" />
      <ellipse
        cx={cx}
        cy={cy}
        rx={Math.abs(termX)}
        ry={r}
        fill={isWaxing ? '#0A0E1A' : '#F5A623'}
        opacity="0.95"
      />
      {isWaxing ? (
        <path
          d={`M ${cx} ${cy - r} A ${r} ${r} 0 0 0 ${cx} ${cy + r} A ${Math.abs(termX)} ${r} 0 0 ${illuminatedFraction > 0.5 ? 0 : 1} ${cx} ${cy - r}`}
          fill="#0A0E1A"
          opacity="0.9"
        />
      ) : (
        <path
          d={`M ${cx} ${cy - r} A ${r} ${r} 0 0 1 ${cx} ${cy + r} A ${Math.abs(termX)} ${r} 0 0 ${illuminatedFraction > 0.5 ? 1 : 0} ${cx} ${cy - r}`}
          fill="#0A0E1A"
          opacity="0.9"
        />
      )}
    </svg>
  );
}

export function MoonCard({ moon }: MoonCardProps) {
  return (
    <Card className="flex items-center gap-5">
      <MoonPhaseIcon ageDays={moon.ageDays} />
      <div className="flex-1">
        <h3 className="font-heading font-semibold text-foreground text-[18px]">{moon.phase}</h3>
        <div className="text-sm text-muted mt-1">
          <span className="tabular-nums">{moon.illumination}% illuminated</span>
        </div>
        <div className="flex gap-4 mt-2 text-sm text-muted">
          <span>
            Rise: <span className="text-foreground/80">{moon.rise ? formatTime(new Date(moon.rise)) : '—'}</span>
          </span>
          <span>
            Set: <span className="text-foreground/80">{moon.set ? formatTime(new Date(moon.set)) : '—'}</span>
          </span>
        </div>
      </div>
    </Card>
  );
}
