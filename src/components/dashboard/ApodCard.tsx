'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import type { ApodData } from '@/types';
import { fetchApod } from '@/lib/api/apod';
import { Card } from '@/components/ui/Card';

export function ApodCard() {
  const [apod, setApod] = useState<ApodData | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    fetchApod().then((data) => {
      if (data) setApod(data);
      else setError(true);
    });
  }, []);

  if (error) {
    return (
      <Card className="text-center py-8">
        <p className="text-sm text-muted">Astronomy image unavailable today</p>
      </Card>
    );
  }

  if (!apod) {
    return (
      <Card>
        <div className="space-y-3">
          <div className="h-48 skeleton-shimmer rounded-[8px]" />
          <div className="h-4 skeleton-shimmer rounded w-2/3" />
          <div className="h-3 skeleton-shimmer rounded w-full" />
        </div>
      </Card>
    );
  }

  return (
    <Card className="animate-fade-in">
      <h3 className="font-heading font-semibold text-foreground mb-3 text-[18px]">NASA Picture of the Day</h3>
      {apod.mediaType === 'image' ? (
        <Image
          src={apod.url}
          alt={apod.title}
          width={800}
          height={450}
          className="w-full h-52 object-cover rounded-[8px] mb-3"
          unoptimized
        />
      ) : (
        <div className="w-full h-52 bg-border/40 rounded-[8px] mb-3 flex items-center justify-center">
          <a href={apod.url} target="_blank" rel="noopener noreferrer" className="text-primary text-sm hover:underline transition-colors duration-200">
            Watch video
          </a>
        </div>
      )}
      <h4 className="text-sm font-medium text-foreground">{apod.title}</h4>
      <p className="text-xs text-muted mt-1.5 line-clamp-3 leading-relaxed">{apod.explanation}</p>
    </Card>
  );
}
