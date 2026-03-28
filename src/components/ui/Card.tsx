import { cn } from '@/lib/utils';

interface CardProps {
  className?: string;
  children: React.ReactNode;
}

export function Card({ className, children }: CardProps) {
  return (
    <div className={cn('bg-surface border border-border rounded-[10px] p-5', className)}>
      {children}
    </div>
  );
}
