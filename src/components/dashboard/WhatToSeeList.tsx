import type { CelestialObject } from '@/types';
import { Card } from '@/components/ui/Card';
import { CelestialObjectCard } from './CelestialObjectCard';

interface WhatToSeeListProps {
  objects: CelestialObject[];
  limit?: number;
}

export function WhatToSeeList({ objects, limit }: WhatToSeeListProps) {
  const displayed = limit ? objects.slice(0, limit) : objects;
  const visibleCount = objects.filter((o) => o.isVisible).length;

  if (objects.length === 0) {
    return (
      <Card>
        <h3 className="font-heading font-semibold text-foreground mb-2 text-[18px]">What to See Tonight</h3>
        <p className="text-sm text-muted py-6 text-center">
          Enter a location to see what&apos;s visible in your sky
        </p>
      </Card>
    );
  }

  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-heading font-semibold text-foreground text-[18px]">What to See Tonight</h3>
        <span className="text-xs text-accent font-medium tabular-nums">{visibleCount} visible now</span>
      </div>
      <div className="space-y-1.5">
        {displayed.map((obj) => (
          <CelestialObjectCard key={obj.id} object={obj} />
        ))}
      </div>
      {limit && objects.length > limit && (
        <p className="text-center text-xs text-muted mt-4 py-1">
          + {objects.length - limit} more objects
        </p>
      )}
    </Card>
  );
}
