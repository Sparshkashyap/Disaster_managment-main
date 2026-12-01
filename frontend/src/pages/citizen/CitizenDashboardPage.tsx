import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ClipboardList, Shield, Map as MapIcon, Clock, Phone } from 'lucide-react';
import type { Incident } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { useFetch } from '@/hooks/useFetch';
import { incidentService } from '@/services';
import { IncidentCard } from '@/components/common/IncidentCard';
import { StatCard } from '@/components/dashboard/StatCard';
import { Card, CardHeader } from '@/components/common/Card';
import { StatusBadge, } from '@/components/common/StatusBadge';
import { EmptyState, ErrorState } from '@/components/common/States';
import { TableSkeleton } from '@/components/common/LoadingState';
import { formatRelativeTime } from '@/utils';
import { mockHazardWarnings } from '@/data/weather';
import { formatDateTime } from '@/utils';

export default function CitizenDashboardPage() {
  const { user } = useAuth();
  const { data, loading, error, refetch } = useFetch(
    () => incidentService.list({}, 1, 100),
    []
  );

  const myIncidents = useMemo(
    () => (data?.items ?? []).filter((i) => i.reportedBy === user?.id),
    [data, user]
  );

  if (error) return <ErrorState message={error} onRetry={refetch} />;

  const active = myIncidents.filter((i) => i.status !== 'resolved').length;
  const resolved = myIncidents.filter((i) => i.status === 'resolved').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">My Dashboard</h1>
          <p className="mt-0.5 text-sm text-slate-400">
            Welcome back, {user?.name.split(' ')[0]}. Track your reports and stay alert.
          </p>
        </div>
        <Link to="/citizen/report">
          <span className="inline-flex items-center gap-2 rounded-lg bg-accent-600 px-4 py-2 text-sm font-medium text-white hover:bg-accent-500">
            <AlertCircle className="h-4 w-4" /> Report new incident
          </span>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="My Reports" value={myIncidents.length} icon={<ClipboardList className="h-5 w-5" />} accent="cyan" />
        <StatCard label="Active" value={active} icon={<Clock className="h-5 w-5" />} accent="orange" />
        <StatCard label="Resolved" value={resolved} icon={<Shield className="h-5 w-5" />} accent="green" />
        <StatCard label="Emergency No." value="112" icon={<Phone className="h-5 w-5" />} accent="red" />
      </div>

      {/* Active hazard warnings */}
      <Card>
        <CardHeader
          title="Emergency Alerts"
          subtitle="Active hazard warnings in your region (demo data)"
          icon={<Shield className="h-5 w-5" />}
          action={
            <Link to="/citizen/alerts" className="text-sm font-medium text-accent-400 hover:underline">
              View all →
            </Link>
          }
        />
        <div className="mt-4 space-y-3">
          {mockHazardWarnings.slice(0, 2).map((h) => (
            <div
              key={h.id}
              className="flex items-start justify-between gap-3 rounded-lg border border-warning/30 bg-warning/10 px-4 py-3"
            >
              <div>
                <p className="text-sm font-medium text-slate-200">{h.title}</p>
                <p className="mt-0.5 text-xs text-slate-400">{h.area}</p>
              </div>
              <span className="inline-flex flex-shrink-0 items-center rounded-full border border-warning/40 bg-warning/15 px-2.5 py-0.5 text-xs font-medium uppercase text-warning">
                {h.level}
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* My recent incidents */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-100">My recent reports</h2>
          <Link to="/citizen/incidents" className="text-sm font-medium text-accent-400 hover:underline">
            View all →
          </Link>
        </div>
        {loading ? (
          <TableSkeleton rows={3} />
        ) : myIncidents.length === 0 ? (
          <Card>
            <EmptyState
              title="No reports yet"
              message="When you report an incident, it will appear here with live status tracking."
              icon={<ClipboardList className="h-7 w-7" />}
              action={{
                label: 'Report your first incident',
                onClick: () => (window.location.href = '/citizen/report'),
              }}
            />
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {myIncidents.slice(0, 3).map((inc) => (
              <IncidentCard key={inc.id} incident={inc} to={`/citizen/incidents?focus=${inc.id}`} />
            ))}
          </div>
        )}
      </div>

      {/* Status timeline preview */}
      {myIncidents.length > 0 && (
        <Card>
          <CardHeader title="Latest status updates" subtitle="Demo data" icon={<Clock className="h-5 w-5" />} />
          <ul className="mt-4 space-y-3">
            {myIncidents.slice(0, 3).map((inc) => {
              const last = inc.statusHistory[inc.statusHistory.length - 1];
              return (
                <li key={inc.id} className="flex items-center justify-between gap-3 rounded-lg bg-slate-800/40 px-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-200">{inc.title}</p>
                    <p className="text-xs text-slate-500">
                      {last?.note} — {formatRelativeTime(last?.at ?? inc.reportedAt)}
                    </p>
                  </div>
                  <StatusBadge status={inc.status} />
                </li>
              );
            })}
          </ul>
        </Card>
      )}
    </div>
  );
}

export function mapIncidentStatusTimeline(inc: Incident) {
  return inc.statusHistory.map((s) => ({ ...s, label: s.status, at: formatDateTime(s.at) }));
}
