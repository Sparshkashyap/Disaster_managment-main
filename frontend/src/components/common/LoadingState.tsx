import type { CSSProperties } from 'react';
import { cn } from '@/utils';

export function Skeleton({
  className,
  style,
}: {
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={cn('animate-pulse rounded-md bg-slate-700/40', className)}
      style={style}
      aria-hidden="true"
    />
  );
}

export function LoadingState({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12" role="status">
      <span
        className="h-8 w-8 animate-spin rounded-full border-2 border-accent-500 border-t-transparent"
        aria-hidden="true"
      />
      <span className="text-sm text-slate-400">{label}</span>
    </div>
  );
}

export function TableSkeleton({ rows = 5, cols = 4 }: { rows?: number; cols?: number }) {
  return (
    <div className="space-y-3">
      <Skeleton className="h-10 w-full" />
      {Array.from({ length: rows }).map((_, i) => (
        <Skeleton key={i} className="h-12 w-full" style={{ animationDelay: `${i * 60}ms` }} />
      ))}
    </div>
  );
}
