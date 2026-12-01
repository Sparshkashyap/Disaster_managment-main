import { useMemo, useState } from 'react';
import { AlertCircle, ShieldCheck, UserPlus, Truck, Pencil } from 'lucide-react';
import type { Incident, IncidentStatus } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { useUI } from '@/context/UIContext';
import { useFetch } from '@/hooks/useFetch';
import { incidentService, responderService, resourceService } from '@/services';
import { IncidentTable } from '@/components/common/IncidentTable';
import { Card, CardHeader } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { SeverityBadge, StatusBadge } from '@/components/common/StatusBadge';
import { ConfirmationModal } from '@/components/common/ConfirmationModal';
import { EmptyState, ErrorState } from '@/components/common/States';
import { TableSkeleton } from '@/components/common/LoadingState';
import { statusConfig, severityConfig } from '@/utils/constants';
import { formatRelativeTime, formatDateTime } from '@/utils';
import type { Responder, Resource } from '@/types';

export default function AdminIncidentsPage() {
  const { user } = useAuth();
  const { toast } = useUI();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [confirmVerify, setConfirmVerify] = useState(false);
  const [assignResponder, setAssignResponder] = useState('');
  const [allocateResource, setAllocateResource] = useState('');
  const [busy, setBusy] = useState(false);

  const incidentsQuery = useFetch(() => incidentService.list({}, 1, 100), []);
  const respondersQuery = useFetch(() => responderService.list(), []);
  const resourcesQuery = useFetch(() => resourceService.list(), []);

  const incidents = incidentsQuery.data?.items ?? [];
  const selected = useMemo(
    () => incidents.find((i) => i.id === selectedId) ?? null,
    [incidents, selectedId]
  );

  const availableResponders = (respondersQuery.data ?? []).filter(
    (r) => r.availability === 'available'
  );
  const availableResources = (resourcesQuery.data ?? []).filter(
    (r) => r.status === 'available'
  );

  if (incidentsQuery.error) return <ErrorState message={incidentsQuery.error} onRetry={incidentsQuery.refetch} />;

  const handleVerify = async () => {
    if (!selected) return;
    setBusy(true);
    try {
      await incidentService.updateStatus(selected.id, 'verified', 'Verified by admin', user?.name ?? 'Admin');
      await incidentsQuery.refetch();
      toast({ title: 'Incident verified', type: 'success' });
      setConfirmVerify(false);
    } catch {
      toast({ title: 'Verification failed', type: 'error' });
    } finally {
      setBusy(false);
    }
  };

  const handleAssign = async () => {
    if (!selected || !assignResponder) return;
    setBusy(true);
    try {
      await incidentService.assignResponder(selected.id, assignResponder, user?.name ?? 'Admin');
      await incidentsQuery.refetch();
      toast({ title: 'Responder assigned', type: 'success' });
      setAssignResponder('');
    } catch {
      toast({ title: 'Assignment failed', type: 'error' });
    } finally {
      setBusy(false);
    }
  };

  const handleAllocate = async () => {
    if (!selected || !allocateResource) return;
    setBusy(true);
    try {
      await incidentService.allocateResource(selected.id, allocateResource);
      await resourceService.deploy(allocateResource, selected.id);
      await Promise.all([incidentsQuery.refetch(), resourcesQuery.refetch()]);
      toast({ title: 'Resource allocated', type: 'success' });
      setAllocateResource('');
    } catch {
      toast({ title: 'Allocation failed', type: 'error' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">All Incidents</h1>
        <p className="mt-1 text-sm text-slate-400">
          Verify reports, assign responders and allocate resources. (Demo data)
        </p>
      </div>

      {incidentsQuery.loading ? (
        <TableSkeleton rows={5} />
      ) : (
        <>
          <IncidentTable
            incidents={incidents}
            emptyMessage="No incidents match your filters."
          />

          {/* Selected incident actions */}
          {selected ? (
            <Card>
              <CardHeader
                title={selected.title}
                subtitle={`${selected.code} — ${selected.location.label}`}
                icon={<Pencil className="h-5 w-5" />}
                action={
                  <div className="flex gap-2">
                    <SeverityBadge severity={selected.severity} />
                    <StatusBadge status={selected.status} />
                  </div>
                }
              />
              <p className="mt-3 text-sm text-slate-400">{selected.description}</p>
              <p className="mt-1 text-xs text-slate-500">
                Reported {formatDateTime(selected.reportedAt)} by {selected.reportedBy}
              </p>

              <div className="mt-5 grid gap-4 lg:grid-cols-3">
                {/* Verify */}
                <div className="rounded-lg border border-slate-700/60 p-4">
                  <p className="text-sm font-medium text-slate-300">Verify report</p>
                  <p className="mt-1 text-xs text-slate-500">
                    Confirm this incident is genuine before dispatching resources.
                  </p>
                  <Button
                    size="sm"
                    className="mt-3"
                    disabled={selected.status !== 'reported'}
                    onClick={() => setConfirmVerify(true)}
                    leftIcon={<ShieldCheck className="h-4 w-4" />}
                  >
                    {selected.status === 'reported' ? 'Verify incident' : 'Already verified'}
                  </Button>
                </div>

                {/* Assign responder */}
                <div className="rounded-lg border border-slate-700/60 p-4">
                  <p className="text-sm font-medium text-slate-300">Assign responder</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {availableResponders.length} available now.
                  </p>
                  <div className="mt-3 flex gap-2">
                    <select
                      value={assignResponder}
                      onChange={(e) => setAssignResponder(e.target.value)}
                      className="flex-1 rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-200"
                      aria-label="Select responder"
                    >
                      <option value="">Choose responder…</option>
                      {availableResponders.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name} — {r.agency}
                        </option>
                      ))}
                    </select>
                    <Button size="sm" disabled={!assignResponder} loading={busy} onClick={handleAssign}>
                      Assign
                    </Button>
                  </div>
                </div>

                {/* Allocate resource */}
                <div className="rounded-lg border border-slate-700/60 p-4">
                  <p className="text-sm font-medium text-slate-300">Allocate resource</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {availableResources.length} available.
                  </p>
                  <div className="mt-3 flex gap-2">
                    <select
                      value={allocateResource}
                      onChange={(e) => setAllocateResource(e.target.value)}
                      className="flex-1 rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-200"
                      aria-label="Select resource"
                    >
                      <option value="">Choose resource…</option>
                      {availableResources.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name} ({r.type.replace('_', ' ')})
                        </option>
                      ))}
                    </select>
                    <Button size="sm" disabled={!allocateResource} loading={busy} onClick={handleAllocate}>
                      <Truck className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Assigned so far */}
              <div className="mt-4 border-t border-slate-800 pt-4">
                <p className="text-xs font-medium text-slate-400">Currently assigned</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {selected.assignedResponderId && (
                    <span className="rounded-full bg-accent-500/15 px-3 py-1 text-xs text-accent-300">
                      Responder: {respondersQuery.data?.find((r) => r.id === selected.assignedResponderId)?.name ?? 'Unknown'}
                    </span>
                  )}
                  {selected.resourceIds.map((rid) => {
                    const res = resourcesQuery.data?.find((r) => r.id === rid);
                    return res ? (
                      <span key={rid} className="rounded-full bg-slate-700/50 px-3 py-1 text-xs text-slate-300">
                        {res.name}
                      </span>
                    ) : null;
                  })}
                  {!selected.assignedResponderId && selected.resourceIds.length === 0 && (
                    <span className="text-xs text-slate-500">Nothing assigned yet.</span>
                  )}
                </div>
              </div>
            </Card>
          ) : (
            <Card>
              <EmptyState
                title="Select an incident"
                message="Click an incident ID in the table above to manage verification, assignment and resources."
                icon={<AlertCircle className="h-7 w-7" />}
              />
            </Card>
          )}
        </>
      )}

      <ConfirmationModal
        open={confirmVerify}
        title="Verify this incident?"
        message={`"${selected?.title}" will be marked as verified and eligible for responder assignment.`}
        confirmLabel="Verify"
        variant="primary"
        onCancel={() => setConfirmVerify(false)}
        onConfirm={handleVerify}
      />
    </div>
  );
}
