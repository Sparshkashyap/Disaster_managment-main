import { useMemo } from 'react';
import { CheckCircle2, Clock, MapPin } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useFetch } from '@/hooks/useFetch';
import { incidentService } from '@/services';
import { Card, CardHeader } from '@/components/common/Card';
import { IncidentTable } from '@/components/common/IncidentTable';
import { StatCard } from '@/components/dashboard/StatCard';
import { EmptyState, ErrorState } from '@/components/common/States';
import { TableSkeleton } from '@/components/common/LoadingState';
import { StatusBadge } from '@/components/common/StatusBadge';
import { formatDateTime } from '@/utils';
import { statusConfig } from '@/utils/constants';

export default function ResponderHistoryPage() {
  const { user } = useAuth();
  const { data, loading, error, refetch } = useFetch(() => incidentService.list({}, 1, 100), []);

  const resolved = useMemo(
    () =>
      (data?.items ?? []).filter(
        (i) => i.assignedResponderId === user?.id && i.status === 'resolved'
      ),
    [data, user]
  );

  if (error) return <ErrorState message={error} onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Incident History</h1>
        <p className="mt-1 text-sm text-slate-400">
          Your resolved assignments with full status trails (demo data).
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatCard label="Resolved Incidents" value={resolved.length} icon={<CheckCircle2 className="h-5 w-5" />} accent="green" />
        <StatCard
          label="People Affected (total)"
          value={resolved.reduce((sum, i) => sum + (i.affectedPeople ?? 0), 0)}
          icon={<Clock className="h-5 w-5" />}
          accent="cyan"
        />
      </div>

      {loading ? (
        <TableSkeleton rows={4} />
      ) : resolved.length === 0 ? (
        <Card>
          <EmptyState
            title="No resolved incidents yet"
            message="Incidents you've handled through to resolution will appear here."
            icon={<CheckCircle2 className="h-7 w-7" />}
          />
        </Card>
      ) : (
        <>
          <Card>
            <CardHeader title="Resolved details" subtitle="Demo data" />
            <ul className="mt-4 space-y-3">
              {resolved.map((inc) => {
                const last = inc.statusHistory[inc.statusHistory.length - 1];
                return (
                  <li key={inc.id} className="rounded-lg bg-slate-800/40 px-4 py-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium text-slate-200">
                          {inc.code} — {inc.title}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                          <MapPin className="h-3 w-3" /> {inc.location.label}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <StatusBadge status={inc.status} />
                      </div>
                    </div>
                    {last && (
                      <p className="mt-2 text-xs text-slate-500">
                        {statusConfig[last.status].label}: {last.note} — {formatDateTime(last.at)}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          </Card>
          <IncidentTable incidents={resolved} emptyMessage="No resolved incidents." />
        </>
      )}
    </div>
  );
}
