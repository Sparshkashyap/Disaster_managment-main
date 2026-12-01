import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Crosshair, Filter } from 'lucide-react';
import { Card } from '@/components/common/Card';
import { InteractiveMap } from '@/components/maps/InteractiveMap';
import { SeverityBadge } from '@/components/common/SeverityBadge';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState } from '@/components/common/States';
import { useFetch } from '@/hooks/useFetch';
import { incidentService } from '@/services';
import { severityConfig, statusConfig, incidentCategories, categoryConfig } from '@/utils/constants';
import type { IncidentSeverity, IncidentStatus, IncidentCategory } from '@/types';

export default function MapPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const focusIncidentId = searchParams.get('incident') ?? undefined;
  const { data, loading } = useFetch(() => incidentService.map(), []);

  const incidents = useMemo(() => data ?? [], [data]);

  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState<IncidentSeverity | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<IncidentStatus | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<IncidentCategory | 'all'>('all');

  const filtered = useMemo(
    () =>
      incidents.filter((i) => {
        if (severityFilter !== 'all' && i.severity !== severityFilter) return false;
        if (statusFilter !== 'all' && i.status !== statusFilter) return false;
        if (categoryFilter !== 'all' && i.category !== categoryFilter) return false;
        if (search) {
          const q = search.toLowerCase();
          if (
            !i.title.toLowerCase().includes(q) &&
            !i.location.label.toLowerCase().includes(q) &&
            !i.code.toLowerCase().includes(q)
          ) {
            return false;
          }
        }
        return true;
      }),
    [incidents, search, severityFilter, statusFilter, categoryFilter]
  );

  const focused = focusIncidentId ? incidents.find((i) => i.id === focusIncidentId) : undefined;

  function clearFocus() {
    searchParams.delete('incident');
    setSearchParams(searchParams, { replace: true });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Live Incident Map</h1>
          <p className="mt-1 text-sm text-slate-400">
            Real-time view of reported incidents across monitored regions (demo data).
          </p>
        </div>
        <span className="rounded-md border border-slate-700 bg-slate-850 px-2 py-1 text-xs text-slate-500">
          Demo data
        </span>
      </div>

      <Card>
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by title, location or incident code…"
              aria-label="Search incidents"
              className="w-full rounded-lg border border-slate-700 bg-slate-800 py-2 pl-9 pr-3 text-sm text-slate-200 placeholder:text-slate-500 focus:border-accent-500 focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Filter className="h-4 w-4 text-slate-500" aria-hidden="true" />
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value as IncidentSeverity | 'all')}
              aria-label="Filter by severity"
              className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-200 focus:border-accent-500 focus:outline-none"
            >
              <option value="all">All severities</option>
              {Object.entries(severityConfig).map(([key, cfg]) => (
                <option key={key} value={key}>
                  {cfg.label}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as IncidentStatus | 'all')}
              aria-label="Filter by status"
              className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-200 focus:border-accent-500 focus:outline-none"
            >
              <option value="all">All statuses</option>
              {Object.entries(statusConfig).map(([key, cfg]) => (
                <option key={key} value={key}>
                  {cfg.label}
                </option>
              ))}
            </select>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as IncidentCategory | 'all')}
              aria-label="Filter by category"
              className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-200 focus:border-accent-500 focus:outline-none"
            >
              <option value="all">All categories</option>
              {incidentCategories.map((c) => (
                <option key={c} value={c}>
                  {categoryConfig[c].label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {focused && (
        <Card className="border-accent-500/40 bg-accent-500/5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-mono text-xs text-slate-400">{focused.code}</p>
              <h3 className="font-semibold text-slate-100">{focused.title}</h3>
              <p className="mt-0.5 text-xs text-slate-400">
                {focused.location.label}
              </p>
              <div className="mt-2 flex items-center gap-2">
                <SeverityBadge severity={focused.severity} />
                <StatusBadge status={focused.status} />
              </div>
            </div>
            <button
              onClick={clearFocus}
              className="rounded-lg border border-slate-600 px-3 py-1.5 text-sm text-slate-300 hover:bg-slate-800"
            >
              Clear focus
            </button>
          </div>
        </Card>
      )}

      {loading ? (
        <Card>
          <div className="flex h-96 items-center justify-center text-sm text-slate-400">
            Loading map…
          </div>
        </Card>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Crosshair className="h-7 w-7" />}
          title="No matching incidents"
          message="No incidents match the current filters. Try clearing the search or widening the filters."
        />
      ) : (
        <InteractiveMap incidents={filtered} height="560px" focusIncidentId={focusIncidentId} />
      )}
    </div>
  );
}
