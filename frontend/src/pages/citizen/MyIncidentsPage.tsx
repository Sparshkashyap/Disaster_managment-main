import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ClipboardList, Clock, MapPin, FileText } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useFetch } from '@/hooks/useFetch';
import { incidentService } from '@/services';
import { IncidentTable } from '@/components/common/IncidentTable';
import { Card, CardHeader } from '@/components/common/Card';
import { EmptyState, ErrorState } from '@/components/common/States';
import { TableSkeleton } from '@/components/common/LoadingState';
import { StatusBadge } from '@/components/common/StatusBadge';
import { SeverityBadge } from '@/components/common/SeverityBadge';
import { formatDateTime } from '@/utils';
import { statusFlow, statusConfig } from '@/utils/constants';
import type { Incident } from '@/types';

export default function MyIncidentsPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const focusId = searchParams.get('focus');
  const [selected, setSelected] = useState<Incident | null>(null);

  const { data, loading, error, refetch } = useFetch(() => incidentService.list({}, 1, 100), []);

  const myIncidents = useMemo(
    () => (data?.items ?? []).filter((i) => i.reportedBy === user?.id),
    [data, user]
  );

  const focusIncident = useMemo(
    () => myIncidents.find((i) => i.id === focusId) ?? null,
    [myIncidents, focusId]
  );

  const detail = selected ?? focusIncident;

  if (error) return <ErrorState message={error} onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">My Incidents</h1>
        <p className="mt-1 text-sm text-slate-400">
          Track the status of incidents you've reported. Click an ID to see the full timeline.
        </p>
      </div>

      {loading ? (
        <TableSkeleton rows={4} />
      ) : myIncidents.length === 0 ? (
        <Card>
          <EmptyState
            title="No incidents reported yet"
            message="Your reports will show up here once you submit one."
            icon={<ClipboardList className="h-7 w-7" />}
            action={{ label: 'Report an incident', onClick: () => (window.location.href = '/citizen/report') }}
          />
        </Card>
      ) : (
        <>
          {detail && <IncidentTimeline incident={detail} />}
          <IncidentTable incidents={myIncidents} emptyMessage="No incidents match your filters." />
        </>
      )}
    </div>
  );
}

function IncidentTimeline({ incident }: { incident: Incident }) {
  const currentIdx = statusFlow.indexOf(incident.status);
  const history = incident.statusHistory;

  return (
    <Card>
      <CardHeader
        title={incident.title}
        subtitle={`${incident.code} — ${incident.location.label}`}
        icon={<FileText className="h-5 w-5" />}
        action={
          <div className="flex gap-2">
            <SeverityBadge severity={incident.severity} />
            <StatusBadge status={incident.status} />
          </div>
        }
      />
      <p className="mt-3 text-sm leading-relaxed text-slate-400">{incident.description}</p>

      <div className="mt-6">
        <h4 className="text-sm font-semibold text-slate-300">Status timeline</h4>
        <ol className="mt-4 space-y-0">
          {history.map((s, i) => {
            const isLast = i === history.length - 1;
            const done = statusFlow.indexOf(s.status) <= currentIdx;
            return (
              <li key={s.id} className="relative flex gap-4 pb-6 last:pb-0">
                {!isLast && (
                  <span
                    className="absolute left-[9px] top-5 h-full w-px bg-slate-700"
                    aria-hidden="true"
                  />
                )}
                <span
                  className={
                    done
                      ? 'relative z-10 mt-1 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border-2 border-accent-500 bg-accent-600'
                      : 'relative z-10 mt-1 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border-2 border-slate-700 bg-slate-800'
                  }
                >
                  {done && <span className="h-2 w-2 rounded-full bg-white" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-medium text-slate-200">
                      {statusConfig[s.status].label}
                    </span>
                    <span className="text-xs text-slate-500">{formatDateTime(s.at)}</span>
                  </div>
                  <p className="mt-0.5 text-sm text-slate-400">{s.note}</p>
                  <p className="mt-0.5 text-xs text-slate-600">by {s.by}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      {incident.images.length > 0 && (
        <div className="mt-6">
          <h4 className="text-sm font-semibold text-slate-300">Attached photos</h4>
          <div className="mt-3 flex gap-2 overflow-x-auto">
            {incident.images.map((img) => (
              <img
                key={img.id}
                src={img.url}
                alt={img.name}
                className="h-24 w-32 flex-shrink-0 rounded-lg border border-slate-700 object-cover"
              />
            ))}
          </div>
        </div>
      )}

      <div className="mt-6 flex items-center gap-4 border-t border-slate-800 pt-4 text-xs text-slate-500">
        <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" /> Reported {formatDateTime(incident.reportedAt)}</span>
        <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {incident.location.lat.toFixed(4)}, {incident.location.lng.toFixed(4)}</span>
      </div>
    </Card>
  );
}
