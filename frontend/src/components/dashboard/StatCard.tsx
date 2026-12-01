import type { ReactNode } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/utils';

interface Props {
  label: string;
  value: string | number;
  icon: ReactNode;
  trend?: { value: string; direction: 'up' | 'down' };
  accent?: 'cyan' | 'red' | 'orange' | 'amber' | 'blue' | 'green';
}

const accentColors: Record<string, string> = {
  cyan: 'text-accent-400 bg-accent-500/10',
  red: 'text-critical bg-critical/10',
  orange: 'text-high bg-high/10',
  amber: 'text-medium bg-medium/10',
  blue: 'text-low bg-low/10',
  green: 'text-safe bg-safe/10',
};

export function StatCard({ label, value, icon, trend, accent = 'cyan' }: Props) {
  return (
    <div className="rounded-xl border border-slate-700/60 bg-slate-850/80 p-5 shadow-sm transition-colors hover:border-slate-600">
      <div className="flex items-center justify-between">
        <div className={cn('flex h-10 w-10 items-center justify-center rounded-lg', accentColors[accent])}>
          {icon}
        </div>
        {trend && (
          <span
            className={cn(
              'flex items-center gap-1 text-xs font-medium',
              trend.direction === 'up' ? 'text-safe' : 'text-critical'
            )}
          >
            {trend.direction === 'up' ? (
              <TrendingUp className="h-3.5 w-3.5" />
            ) : (
              <TrendingDown className="h-3.5 w-3.5" />
            )}
            {trend.value}
          </span>
        )}
      </div>
      <p className="mt-4 text-2xl font-bold text-slate-100">{value}</p>
      <p className="mt-1 text-sm text-slate-400">{label}</p>
    </div>
  );
}
