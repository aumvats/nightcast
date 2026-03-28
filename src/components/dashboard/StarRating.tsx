import { cn } from '@/lib/utils';

interface StarRatingProps {
  stars: number | null;
  size?: 'sm' | 'lg';
  className?: string;
}

const labels: Record<number, string> = {
  1: 'Poor',
  2: 'Fair',
  3: 'Good',
  4: 'Great',
  5: 'Excellent',
};

export function StarRating({ stars, size = 'lg', className }: StarRatingProps) {
  const isLarge = size === 'lg';

  if (stars === null) {
    return (
      <div className={cn('flex flex-col items-center gap-2', className)}>
        <div className={cn('flex', isLarge ? 'gap-1.5' : 'gap-1')}>
          {[1, 2, 3, 4, 5].map((i) => (
            <svg
              key={i}
              className={cn('text-border/60', isLarge ? 'h-9 w-9' : 'h-5 w-5')}
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
            </svg>
          ))}
        </div>
        <span className={cn('text-muted', isLarge ? 'text-base' : 'text-xs')}>N/A</span>
      </div>
    );
  }

  return (
    <div className={cn('flex flex-col items-center gap-2', className)}>
      <div className={cn('flex', isLarge ? 'gap-1.5' : 'gap-1')}>
        {[1, 2, 3, 4, 5].map((i) => (
          <svg
            key={i}
            className={cn(
              'star-pop transition-colors duration-200',
              i <= stars ? 'text-accent drop-shadow-[0_0_6px_rgba(245,166,35,0.4)]' : 'text-border/40',
              isLarge ? 'h-9 w-9' : 'h-5 w-5'
            )}
            style={{ animationDelay: `${(i - 1) * 80}ms` }}
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
          </svg>
        ))}
      </div>
      <span className={cn('font-heading font-semibold tracking-wide', isLarge ? 'text-base text-foreground' : 'text-xs text-muted')}>
        {labels[stars]}
      </span>
    </div>
  );
}
