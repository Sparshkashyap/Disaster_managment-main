import { AlertTriangle, Flame, Activity, Wind, Mountain, Waves } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { IncidentSeverity } from '@/types';
import { severityConfig } from '@/utils/constants';
import { cn } from '@/utils';
import { AlertOctagon } from 'lucide-react';

const severityIcon: Record<IncidentSeverity, LucideIcon> = {
  critical: AlertOctagon,
  high: AlertTriangle,
  medium: AlertTriangle,
  low: Activity,
};

interface Props {
  severity: IncidentSeverity;
  size?: 'sm' | 'md';
  className?: string;
}

export function SeverityBadge({ severity, size = 'sm', className }: Props) {
  const cfg = severityConfig[severity];
  const Icon = severityIcon[severity];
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
      aria-label={`Severity: ${cfg.label}`}
    >
      <Icon className={size === 'sm' ? 'h-3 w-3' : 'h-4 w-4'} aria-hidden="true" />
      {cfg.label}
    </span>
  );
}

export const categoryIcons: Record<string, LucideIcon> = {
  Waves,
  Flame,
  Activity,
  Wind,
  Mountain,
  AlertTriangle,
};
