import { useMemo, useState } from 'react';
import { AlertCircle, MapPin, Navigation, Clock } from 'lucide-react';
import type { Incident, IncidentStatus } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { useUI } from '@/context/UIContext';
import { useFetch } from '@/hooks/useFetch';
import { incidentService, resourceService } from '@/services';
import { Card, CardHeader } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { SeverityBadge } from '@/components/common/SeverityBadge';
import { StatusBadge } from '@/components/common/StatusBadge';
import { FormTextarea, FormSelect } from '@/components/forms/FormFields';
import { EmptyState, ErrorState } from '@/components/common/States';
import { TableSkeleton } from '@/components/common/LoadingState';
import { statusFlow, statusConfig } from '@/utils/constants';
import { formatDateTime, formatRelativeTime } from '@/utils';

export default function ResponderIncidentsPage() {
  const { user } = useAuth();
  const { toast } = useUI();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [newStatus, setNewStatus] = useState<IncidentStatus | ''>('');
  const [updating, setUpdating] = useState(false);

  const incidentsQuery = useFetch(() => incidentService.list({}, 1, 100), []);
  const resourcesQuery = useFetch(() => resourceService.list(), []);

  const assigned = useMemo(
    () => (incidentsQuery.data?.items ?? []).filter((i) => i.assignedResponderId === user?.id),
    [incidentsQuery.data, user]
  );

  const selected = useMemo(
    () => assigned.find((i) => i.id === selectedId) ?? assigned[0] ?? null,
    [assigned, selectedId]
  );

  if (incidentsQuery.error) return <ErrorState message={incidentsQuery.error} onRetry={incidentsQuery.refetch} />;

  const handleUpdate = async () => {
    if (!selected || !newStatus) return;
    setUpdating(true);
    try {
      await incidentService.updateStatus(
        selected.id,
        newStatus,
        note || `Status set to ${statusConfig[newStatus].label}`,
        user?.name ?? 'Responder'
      );
      setNote('');
      setNewStatus('');
      await incidentsQuery.refetch();
      toast({ title: 'Status updated', type: 'success' });
    } catch {
      toast({ title: 'Update failed', type: 'error' });
    } finally {
      setUpdating(false);
    }
  };

  const currentIdx = selected ? statusFlow.indexOf(selected.status) : -1;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Assigned Incidents</h1>
        <p className="mt-1 text-sm text-slate-400">
          Manage your assignments and keep statuses current in the field.
        </p>
      </div>

      {incidentsQuery.loading ? (
        <TableSkeleton rows={4} />
      ) : assigned.length === 0 ? (
        <Card>
          <EmptyState
            title="No assignments"
            message="You have no incidents assigned right now."
            icon={<AlertCircle className="h-7 w-7" />}
          />
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Incident list */}
          <div className="space-y-3">
            {assigned.map((inc) => (
              <button
                key={inc.id}
                onClick={() => setSelectedId(inc.id)}
                className={`w-full rounded-xl border p-4 text-left transition-colors ${
                  selected?.id === inc.id
                    ? 'border-accent-500/50 bg-accent-500/5'
                    : 'border-slate-700/60 bg-slate-850/80 hover:border-slate-600'
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-slate-500">{inc.code}</span>
                  <SeverityBadge severity={inc.severity} />
                  <StatusBadge status={inc.status} />
                </div>
                <h3 className="mt-1.5 font-medium text-slate-200">{inc.title}</h3>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
                  <MapPin className="h-3.5 w-3.5" /> {inc.location.label}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Reported {formatRelativeTime(inc.reportedAt)}
                </p>
              </button>
            ))}
          </div>

          {/* Incident detail + status update */}
          {selected && (
            <Card className="h-fit lg:sticky lg:top-24">
              <CardHeader
                title={selected.title}
                subtitle={`${selected.code} — ${selected.location.label}`}
                icon={<Navigation className="h-5 w-5" />}
                action={<StatusBadge status={selected.status} />}
              />
              <p className="mt-3 text-sm leading-relaxed text-slate-400">{selected.description}</p>

              {/* Status flow progress */}
              <div className="mt-5">
                <p className="text-xs font-medium text-slate-400">Response flow</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {statusFlow.slice(1).map((s, i) => {
                    const idx = statusFlow.indexOf(s);
                    const done = idx <= currentIdx;
                    return (
                      <span
                        key={s}
                        className={
                          done
                            ? 'inline-flex items-center rounded-full bg-accent-600/20 px-2.5 py-1 text-xs font-medium text-accent-300'
                            : 'inline-flex items-center rounded-full bg-slate-800 px-2.5 py-1 text-xs text-slate-500'
                        }
                      >
                        {i + 1}. {statusConfig[s].label}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Resources assigned */}
              {(() => {
                const incResources = (resourcesQuery.data ?? []).filter((r) =>
                  selected.resourceIds.includes(r.id)
                );
                return incResources.length > 0 ? (
                  <div className="mt-5">
                    <p className="text-xs font-medium text-slate-400">Assigned resources</p>
                    <ul className="mt-2 space-y-1.5">
                      {incResources.map((r) => (
                        <li key={r.id} className="rounded-lg bg-slate-800/50 px-3 py-2 text-sm text-slate-300">
                          {r.name} <span className="text-xs text-slate-500">— {r.location.label}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null;
              })()}

              {/* Status history */}
              <div className="mt-5">
                <p className="text-xs font-medium text-slate-400">Timeline</p>
                <ul className="mt-2 space-y-2">
                  {selected.statusHistory.map((s) => (
                    <li key={s.id} className="flex items-start gap-2 text-sm">
                      <Clock className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-slate-500" />
                      <div>
                        <span className="font-medium text-slate-300">{statusConfig[s.status].label}</span>
                        <span className="ml-2 text-xs text-slate-500">{formatDateTime(s.at)}</span>
                        <p className="text-xs text-slate-400">{s.note}</p>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Update status form */}
              <div className="mt-6 space-y-3 border-t border-slate-800 pt-5">
                <p className="text-sm font-medium text-slate-300">Update status</p>
                <FormSelect
                  placeholder="Select new status"
                  options={statusFlow
                    .filter((s) => statusFlow.indexOf(s) > currentIdx && s !== 'reported' && s !== 'verified')
                    .map((s) => ({ value: s, label: statusConfig[s].label }))}
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as IncidentStatus)}
                />
                <FormTextarea
                  placeholder="Add a note (what's happening on site…)"
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
                <Button
                  fullWidth
                  disabled={!newStatus}
                  loading={updating}
                  onClick={handleUpdate}
                >
                  Update incident status
                </Button>
                <a
                  href={`https://www.openstreetmap.org/?mlat=${selected.location.lat}&mlon=${selected.location.lng}#map=15/${selected.location.lat}/${selected.location.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-1 text-xs text-accent-400 hover:underline"
                >
                  <MapPin className="h-3.5 w-3.5" /> Get directions (opens in maps)
                </a>
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}
