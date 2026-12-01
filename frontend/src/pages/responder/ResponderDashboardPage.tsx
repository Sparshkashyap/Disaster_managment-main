import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, MapPin, Navigation, Package, ToggleLeft, ToggleRight, Clock, FileBarChart } from 'lucide-react';
import type { ResponderStatus, Incident } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { useUI } from '@/context/UIContext';
import { useFetch } from '@/hooks/useFetch';
import { incidentService, responderService, resourceService } from '@/services';
import { IncidentCard } from '@/components/common/IncidentCard';
import { StatCard } from '@/components/dashboard/StatCard';
import { Card, CardHeader } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { SeverityBadge } from '@/components/common/SeverityBadge';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState, ErrorState } from '@/components/common/States';
import { TableSkeleton } from '@/components/common/LoadingState';
import { statusFlow, statusConfig } from '@/utils/constants';
import { formatDateTime, formatRelativeTime, cn } from '@/utils';

export default function ResponderDashboardPage() {
  const { user } = useAuth();
  const { toast } = useUI();
  const navigate = useNavigate();
  const [toggling, setToggling] = useState(false);

  const incidentsQuery = useFetch(() => incidentService.list({}, 1, 100), []);
  const respondersQuery = useFetch(() => responderService.list(), []);
  const resourcesQuery = useFetch(() => resourceService.list(), []);

  const me = useMemo(
    () => respondersQuery.data?.find((r) => r.id === user?.id),
    [respondersQuery.data, user]
  );

  const assigned = useMemo(
    () => (incidentsQuery.data?.items ?? []).filter((i) => i.assignedResponderId === user?.id),
    [incidentsQuery.data, user]
  );

  const myResources = useMemo(
    () => (resourcesQuery.data ?? []).filter((r) => r.assignedIncidentId && assigned.some((i) => i.id === r.assignedIncidentId)),
    [resourcesQuery.data, assigned]
  );

  if (incidentsQuery.error) return <ErrorState message={incidentsQuery.error} onRetry={incidentsQuery.refetch} />;

  const active = assigned.filter((i) => i.status !== 'resolved');
  const nextAction = (inc: Incident): Incident['status'] | undefined => {
    const idx = statusFlow.indexOf(inc.status);
    if (idx < 0 || idx >= statusFlow.length - 1) return undefined;
    return statusFlow[idx + 1];
  };

  const toggleAvailability = async () => {
    if (!me) return;
    setToggling(true);
    try {
      const next: ResponderStatus = me.availability === 'available' ? 'busy' : 'available';
      await responderService.setAvailability(me.id, next);
      await respondersQuery.refetch();
      toast({
        title: `You are now ${next === 'available' ? 'Available' : 'Busy'}`,
        type: 'success',
      });
    } catch {
      toast({ title: 'Could not update availability', type: 'error' });
    } finally {
      setToggling(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Responder Dashboard</h1>
          <p className="mt-0.5 text-sm text-slate-400">
            {me ? `${me.agency} — ${me.specialization}` : user?.email}
          </p>
        </div>
        <button
          onClick={toggleAvailability}
          disabled={toggling || !me}
          className={cn(
            'inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50',
            me?.availability === 'available'
              ? 'border-safe/40 bg-safe/10 text-safe hover:bg-safe/20'
              : 'border-warning/40 bg-warning/10 text-warning hover:bg-warning/20'
          )}
        >
          {me?.availability === 'available' ? (
            <ToggleRight className="h-5 w-5" />
          ) : (
            <ToggleLeft className="h-5 w-5" />
          )}
          {me?.availability === 'available' ? 'Available' : me?.availability === 'busy' ? 'Busy' : 'Off duty'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Assigned Incidents" value={assigned.length} icon={<AlertCircle className="h-5 w-5" />} accent="cyan" />
        <StatCard label="Active (unresolved)" value={active.length} icon={<Clock className="h-5 w-5" />} accent="orange" />
        <StatCard label="Resources Assigned" value={myResources.length} icon={<Package className="h-5 w-5" />} accent="amber" />
      </div>

      {/* Priority incidents needing status update */}
      {active.length > 0 && (
        <Card>
          <CardHeader
            title="Active assignments — update status"
            subtitle="Move each incident through the response flow"
            icon={<Navigation className="h-5 w-5" />}
          />
          <div className="mt-4 space-y-4">
            {active.map((inc) => {
              const next = nextAction(inc);
              const resources = (resourcesQuery.data ?? []).filter((r) =>
                inc.resourceIds.includes(r.id)
              );
              return (
                <div key={inc.id} className="rounded-lg border border-slate-700/60 bg-slate-900/50 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs text-slate-500">{inc.code}</span>
                        <SeverityBadge severity={inc.severity} />
                        <StatusBadge status={inc.status} />
                      </div>
                      <h3 className="mt-1.5 font-medium text-slate-200">{inc.title}</h3>
                      <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
                        <MapPin className="h-3.5 w-3.5" /> {inc.location.label}
                      </p>
                      {resources.length > 0 && (
                        <p className="mt-1 text-xs text-slate-500">
                          Resources: {resources.map((r) => r.name).join(', ')}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-shrink-0 flex-col items-end gap-2">
                      {next && (
                        <Button
                          size="sm"
                          onClick={async () => {
                            try {
                              await incidentService.updateStatus(inc.id, next, `Status set to ${statusConfig[next].label}`, me?.name ?? user?.name ?? 'Responder');
                              await incidentsQuery.refetch();
                              toast({ title: `Status updated to ${statusConfig[next].label}`, type: 'success' });
                            } catch {
                              toast({ title: 'Status update failed', type: 'error' });
                            }
                          }}
                        >
                          Mark as {statusConfig[next].label}
                        </Button>
                      )}
                      <a
                        href={`https://www.openstreetmap.org/?mlat=${inc.location.lat}&mlon=${inc.location.lng}#map=15/${inc.location.lat}/${inc.location.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-accent-400 hover:underline"
                      >
                        Open in maps ↗
                      </a>
                    </div>
                  </div>
                  {/* Dispatch instructions */}
                  <div className="mt-3 border-t border-slate-800 pt-3">
                    <p className="text-xs font-medium text-slate-400">Dispatch instructions</p>
                    <p className="mt-1 text-sm text-slate-300">
                      {inc.statusHistory[0]?.note ?? 'No special instructions. Follow standard operating procedure.'}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      )}

      {/* All assigned */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-100">All assigned incidents</h2>
          <Link to="/responder/history" className="text-sm font-medium text-accent-400 hover:underline">
            View history →
          </Link>
        </div>
        {incidentsQuery.loading ? (
          <TableSkeleton rows={3} />
        ) : assigned.length === 0 ? (
          <Card>
            <EmptyState
              title="No assignments yet"
              message="When an admin assigns you to an incident, it will appear here."
              icon={<AlertCircle className="h-7 w-7" />}
            />
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {assigned.map((inc) => (
              <IncidentCard key={inc.id} incident={inc} to="/responder/incidents" />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
