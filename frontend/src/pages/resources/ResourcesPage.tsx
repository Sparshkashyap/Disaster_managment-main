import { useMemo, useState } from 'react';
import { Search, Truck, Ambulance, Users, Home, Package, Wrench, MapPin, Pencil } from 'lucide-react';
import type { Resource, ResourceType, LucideIcon } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { useUI } from '@/context/UIContext';
import { useFetch } from '@/hooks/useFetch';
import { resourceService, incidentService } from '@/services';
import { Card, CardHeader } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { ConfirmationModal } from '@/components/common/ConfirmationModal';
import { EmptyState, ErrorState } from '@/components/common/States';
import { TableSkeleton } from '@/components/common/LoadingState';
import { resourceTypes, resourceTypeConfig } from '@/utils/constants';
import { formatNumber, cn } from '@/utils';
import type { Incident } from '@/types';

const typeIcons: Record<ResourceType, typeof Ambulance> = {
  ambulance: Ambulance,
  fire_truck: Truck,
  rescue_team: Users,
  medical_supplies: Package,
  shelter: Home,
  rescue_equipment: Wrench,
};

const statusStyles: Record<Resource['status'], { label: string; className: string }> = {
  available: { label: 'Available', className: 'border-safe/40 bg-safe/10 text-safe' },
  deployed: { label: 'Deployed', className: 'border-high/40 bg-high/10 text-high' },
  maintenance: { label: 'Maintenance', className: 'border-medium/40 bg-medium/10 text-medium' },
};

export default function ResourcesPage() {
  const { user } = useAuth();
  const { toast } = useUI();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [selected, setSelected] = useState<Resource | null>(null);
  const [confirmAction, setConfirmAction] = useState<'recall' | 'maintenance' | null>(null);
  const [deployIncident, setDeployIncident] = useState('');
  const [busy, setBusy] = useState(false);

  const resourcesQuery = useFetch(() => resourceService.list(), []);
  const incidentsQuery = useFetch(() => incidentService.list({}, 1, 50), []);

  const filtered = useMemo(() => {
    let result = resourcesQuery.data ?? [];
    if (typeFilter !== 'all') result = result.filter((r) => r.type === typeFilter);
    if (search) {
      const s = search.toLowerCase();
      result = result.filter(
        (r) => r.name.toLowerCase().includes(s) || r.location.label.toLowerCase().includes(s)
      );
    }
    return result;
  }, [resourcesQuery.data, search, typeFilter]);

  const openIncidents = useMemo(
    () => (incidentsQuery.data?.items ?? []).filter((i) => i.status !== 'resolved'),
    [incidentsQuery.data]
  );

  if (resourcesQuery.error) return <ErrorState message={resourcesQuery.error} onRetry={resourcesQuery.refetch} />;

  const canManage = user?.role === 'admin';

  const handleDeploy = async () => {
    if (!selected || !deployIncident) return;
    setBusy(true);
    try {
      await resourceService.deploy(selected.id, deployIncident);
      await Promise.all([resourcesQuery.refetch(), incidentsQuery.refetch()]);
      toast({ title: `${selected.name} deployed`, type: 'success' });
      setDeployIncident('');
      setSelected(null);
    } catch {
      toast({ title: 'Deployment failed', type: 'error' });
    } finally {
      setBusy(false);
    }
  };

  const handleAction = async () => {
    if (!selected || !confirmAction) return;
    setBusy(true);
    try {
      if (confirmAction === 'recall') await resourceService.recall(selected.id);
      else await resourceService.setMaintenance(selected.id);
      await Promise.all([resourcesQuery.refetch(), incidentsQuery.refetch()]);
      toast({
        title: confirmAction === 'recall' ? 'Resource recalled' : 'Marked for maintenance',
        type: 'success',
      });
      setConfirmAction(null);
      setSelected(null);
    } catch {
      toast({ title: 'Action failed', type: 'error' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Resource Management</h1>
          <p className="mt-1 text-sm text-slate-400">
            Track and manage vehicles, teams, supplies, shelters and equipment (demo data).
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-medium/40 bg-medium/10 px-2.5 py-0.5 text-xs text-medium">
          Demo data
        </span>
      </div>

      {/* Search & filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or location…"
            className="w-full rounded-lg border border-slate-700 bg-slate-900/60 py-2 pl-9 pr-3 text-sm text-slate-200 placeholder:text-slate-500 focus:border-accent-500 focus:outline-none focus:ring-1 focus:ring-accent-500"
            aria-label="Search resources"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setTypeFilter('all')}
            className={cn(
              'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              typeFilter === 'all' ? 'bg-accent-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
            )}
          >
            All
          </button>
          {resourceTypes.map((t) => {
            const Icon = typeIcons[t];
            return (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  typeFilter === t ? 'bg-accent-600 text-white' : 'bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-slate-200'
                )}
              >
                <Icon className="h-4 w-4" />
                {resourceTypeConfig[t].label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Resource grid */}
      {resourcesQuery.loading ? (
        <TableSkeleton rows={4} />
      ) : filtered.length === 0 ? (
        <Card>
          <EmptyState title="No resources found" message="Try a different search or filter." icon={<Truck className="h-7 w-7" />} />
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((r) => {
            const Icon = typeIcons[r.type];
            const st = statusStyles[r.status];
            const assignedIncident = openIncidents.find((i) => i.id === r.assignedIncidentId);
            return (
              <Card key={r.id} className="flex flex-col justify-between transition-colors hover:border-slate-600">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-800 text-accent-400">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className={cn('rounded-full border px-2.5 py-0.5 text-xs font-medium', st.className)}>
                      {st.label}
                    </span>
                  </div>
                  <h3 className="mt-3 font-semibold text-slate-100">{r.name}</h3>
                  <p className="text-xs text-slate-500">{resourceTypeConfig[r.type].label}</p>
                  <p className="mt-2 flex items-center gap-1 text-xs text-slate-400">
                    <MapPin className="h-3.5 w-3.5 flex-shrink-0" /> {r.location.label}
                  </p>
                  {(r.capacity !== undefined || r.stock !== undefined) && (
                    <p className="mt-1 text-xs text-slate-500">
                      {r.capacity !== undefined && `Capacity: ${formatNumber(r.capacity)}`}
                      {r.capacity !== undefined && r.stock !== undefined && ' • '}
                      {r.stock !== undefined && `Stock: ${formatNumber(r.stock)} ${r.unit ?? ''}`}
                    </p>
                  )}
                  {assignedIncident && (
                    <p className="mt-2 rounded-md bg-high/10 px-2.5 py-1.5 text-xs text-high">
                      Deployed to: {assignedIncident.code} — {assignedIncident.title}
                    </p>
                  )}
                </div>

                {canManage && (
                  <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-800 pt-3">
                    {r.status === 'available' ? (
                      <div className="flex flex-1 gap-2">
                        <select
                          value={deployIncident}
                          onChange={(e) => setDeployIncident(e.target.value)}
                          className="min-w-0 flex-1 rounded-md border border-slate-700 bg-slate-900 px-2 py-1.5 text-xs text-slate-200"
                          aria-label={`Deploy ${r.name} to incident`}
                        >
                          <option value="">Deploy to…</option>
                          {openIncidents.map((i) => (
                            <option key={i.id} value={i.id}>
                              {i.code} — {i.title.slice(0, 30)}
                            </option>
                          ))}
                        </select>
                        <Button
                          size="sm"
                          disabled={!deployIncident}
                          onClick={() => {
                            setSelected(r);
                            handleDeploy();
                          }}
                          loading={busy}
                        >
                          Go
                        </Button>
                      </div>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setSelected(r);
                          setConfirmAction('recall');
                        }}
                      >
                        Recall
                      </Button>
                    )}
                    {r.status !== 'maintenance' && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setSelected(r);
                          setConfirmAction('maintenance');
                        }}
                      >
                        <Pencil className="h-3.5 w-3.5" /> Maintain
                      </Button>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      <ConfirmationModal
        open={!!confirmAction}
        title={confirmAction === 'recall' ? 'Recall this resource?' : 'Send for maintenance?'}
        message={
          confirmAction === 'recall'
            ? `${selected?.name} will be marked as available and unassigned from its current incident.`
            : `${selected?.name} will be taken out of service for maintenance.`
        }
        confirmLabel={confirmAction === 'recall' ? 'Recall' : 'Confirm'}
        onCancel={() => setConfirmAction(null)}
        onConfirm={handleAction}
      />
    </div>
  );
}
