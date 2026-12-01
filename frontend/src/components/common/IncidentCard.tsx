import { MapPin } from 'lucide-react';
import type { Incident } from '@/types';
import { SeverityBadge } from '@/components/common/SeverityBadge';
import { StatusBadge } from '@/components/common/StatusBadge';
import { categoryConfig } from '@/utils/constants';
import { formatRelativeTime } from '@/utils';
import { Link } from 'react-router-dom';
import { Card } from '@/components/common/Card';
import { cn } from '@/utils';

interface Props {
  incident: Incident;
  to?: string;
  className?: string;
}

export function IncidentCard({ incident, to, className }: Props) {
  const cat = categoryConfig[incident.category];
  const linkTo = to ?? `/map?incident=${incident.id}`;
  return (
    <Link to={linkTo} className="block">
      <Card
        className={cn(
          'transition-all hover:border-accent-500/40 hover:shadow-md',
          className
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-slate-500">{incident.code}</span>
              <span className="text-xs text-slate-500">•</span>
              <span className="text-xs text-slate-500">{cat.label}</span>
            </div>
            <h3 className="mt-1 truncate font-semibold text-slate-100">{incident.title}</h3>
            <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
              <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
              <span className="truncate">{incident.location.label}</span>
            </p>
          </div>
        </div>
        <p className="mt-3 line-clamp-2 text-sm text-slate-400">{incident.description}</p>
        <div className="mt-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <SeverityBadge severity={incident.severity} />
            <StatusBadge status={incident.status} />
          </div>
          <span className="text-xs text-slate-500">{formatRelativeTime(incident.reportedAt)}</span>
        </div>
      </Card>
    </Link>
  );
}
