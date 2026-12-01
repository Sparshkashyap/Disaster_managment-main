import type { IncidentStatus } from '@/types';
import { statusConfig } from '@/utils/constants';
import { cn } from '@/utils';

interface Props {
  status: IncidentStatus;
  size?: 'sm' | 'md';
  className?: string;
}

export function StatusBadge({ status, size = 'sm', className }: Props) {
  const cfg = statusConfig[status];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border font-medium',
        cfg.bg,
        cfg.border,
        cfg.text,
        size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-sm',
        className
      )}
      aria-label={`Status: ${cfg.label}`}
    >
      <span className={cn('h-1.5 w-1.5 rounded-full', cfg.text.replace('text-', 'bg-'))} />
      {cfg.label}
    </span>
  );
}

export { SeverityBadge } from './SeverityBadge';
