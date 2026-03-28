import type { CelestialObject } from '@/types';
import { degToCompass, formatTime } from '@/lib/utils';
import { Badge } from '@/components/ui/Badge';

interface CelestialObjectCardProps {
  object: CelestialObject;
}

export function CelestialObjectCard({ object }: CelestialObjectCardProps) {
  return (
    <div className="flex items-center gap-3 p-3 rounded-[8px] bg-background border border-border/40 hover:border-border/80 transition-all duration-200 hover:bg-surface/50 group">
      <div className="shrink-0">
        {object.type === 'planet' ? (
          <div className="h-9 w-9 rounded-full bg-primary/15 flex items-center justify-center text-primary text-sm font-bold transition-transform duration-200 group-hover:scale-110">
            {object.name[0]}
          </div>
        ) : (
          <div className="h-9 w-9 rounded-full bg-accent/15 flex items-center justify-center text-accent text-xs font-bold transition-transform duration-200 group-hover:scale-110">
            {object.id.toUpperCase().replace('M', '')}
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-foreground truncate">{object.name}</span>
          {object.isVisible && <Badge variant="success">Visible</Badge>}
          {!object.isVisible && <Badge>Below horizon</Badge>}
        </div>
        <div className="flex gap-3 mt-0.5 text-xs text-muted">
          {object.description && <span>{object.description}</span>}
          <span className="tabular-nums">Mag {object.magnitude.toFixed(1)}</span>
          {object.isVisible && <span className="tabular-nums">{degToCompass(object.azimuth)} {Math.round(object.altitude)}°</span>}
        </div>
      </div>

      <div className="text-right text-xs text-muted shrink-0 tabular-nums">
        {object.rise && <div>Rise {formatTime(new Date(object.rise))}</div>}
        {object.set && <div>Set {formatTime(new Date(object.set))}</div>}
      </div>
    </div>
  );
}
