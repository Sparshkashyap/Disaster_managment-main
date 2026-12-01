import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Siren,
  AlertOctagon,
  Users,
  Truck,
  CheckCircle2,
  Activity,
  BarChart3,
  PieChart,
  MapPin,
  Clock,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  PieChart as RePieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { Incident } from '@/types';
import { StatCard } from '@/components/dashboard/StatCard';
import { ChartCard } from '@/components/charts/ChartCard';
import { Card, CardHeader } from '@/components/common/Card';
import { SeverityBadge } from '@/components/common/SeverityBadge';
import { StatusBadge } from '@/components/common/StatusBadge';
import { InteractiveMap } from '@/components/maps/InteractiveMap';
import { EmptyState, ErrorState } from '@/components/common/States';
import { TableSkeleton } from '@/components/common/LoadingState';
import { useFetch } from '@/hooks/useFetch';
import { incidentService } from '@/services';
import { mockActivity } from '@/data/activity';
import { mockWeather } from '@/data/weather';
import { formatRelativeTime, formatNumber } from '@/utils';
import { categoryConfig } from '@/utils/constants';

const severityChartColors: Record<string, string> = {
  critical: '#ef4444',
  high: '#f97316',
  medium: '#f59e0b',
  low: '#3b82f6',
};

const categoryColors = ['#06b6d4', '#3b82f6', '#8b5cf6', '#22c55e', '#f59e0b', '#64748b'];

export default function DashboardPage() {
  const { data: incidents, loading, error, refetch } = useFetch(
    () => incidentService.list({}, 1, 100),
    []
  );

  const kpis = useMemo(() => {
    const list = incidents?.items ?? [];
    const active = list.filter((i) => !['resolved'].includes(i.status));
    return {
      totalIncidents: list.length,
      activeEmergencies: active.length,
      critical: list.filter((i) => i.severity === 'critical' && i.status !== 'resolved').length,
      resolved: list.filter((i) => i.status === 'resolved').length,
    };
  }, [incidents]);

  const severityData = useMemo(() => {
    const list = incidents?.items ?? [];
    return (['critical', 'high', 'medium', 'low'] as const).map((sev) => ({
      name: sev.charAt(0).toUpperCase() + sev.slice(1),
      value: list.filter((i) => i.severity === sev).length,
    }));
  }, [incidents]);

  const categoryData = useMemo(() => {
    const list = incidents?.items ?? [];
    return Object.entries(categoryConfig).map(([key, cfg]) => ({
      name: cfg.label,
      value: list.filter((i) => i.category === key).length,
    }));
  }, [incidents]);

  const recentActivity = useMemo(
    () => [...mockActivity].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime()).slice(0, 6),
    []
  );

  if (error) return <ErrorState message={error} onRetry={refetch} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Operations Dashboard</h1>
          <p className="mt-0.5 text-sm text-slate-400">
            Overview of incidents, responders and resources.
          </p>
        </div>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-medium/40 bg-medium/10 px-2.5 py-0.5 text-xs text-medium">
          <Clock className="h-3 w-3" /> Demo data
        </span>
      </div>

      {/* KPI cards */}
      {loading ? (
        <TableSkeleton rows={2} cols={3} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <StatCard label="Total Incidents" value={kpis.totalIncidents} icon={<AlertCircle className="h-5 w-5" />} accent="cyan" />
          <StatCard label="Active Emergencies" value={kpis.activeEmergencies} icon={<Siren className="h-5 w-5" />} accent="orange" />
          <StatCard label="Critical" value={kpis.critical} icon={<AlertOctagon className="h-5 w-5" />} accent="red" />
          <StatCard label="Available Responders" value={4} icon={<Users className="h-5 w-5" />} accent="blue" />
          <StatCard label="Resources Deployed" value={4} icon={<Truck className="h-5 w-5" />} accent="amber" />
          <StatCard label="Resolved" value={kpis.resolved} icon={<CheckCircle2 className="h-5 w-5" />} accent="green" />
        </div>
      )}

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Incidents by Severity" subtitle="Demo data" icon={<BarChart3 className="h-4 w-4" />}>
          {loading ? (
            <TableSkeleton rows={3} />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={severityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#e2e8f0' }}
                />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {severityData.map((entry) => (
                    <Cell key={entry.name} fill={severityChartColors[entry.name.toLowerCase()]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard title="Incidents by Category" subtitle="Demo data" icon={<PieChart className="h-4 w-4" />}>
          {loading ? (
            <TableSkeleton rows={3} />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <RePieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={3}
                >
                  {categoryData.map((_, i) => (
                    <Cell key={i} fill={categoryColors[i % categoryColors.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#e2e8f0' }}
                />
              </RePieChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      {/* Activity + Weather */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader title="Recent Activity" subtitle="Latest events across the platform (demo)" icon={<Activity className="h-5 w-5" />} />
          <ul className="mt-4 divide-y divide-slate-800">
            {recentActivity.map((a) => (
              <li key={a.id} className="flex items-start gap-3 py-3">
                <span className="mt-1.5 h-2 w-2 flex-shrink-0 rounded-full bg-accent-500" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-slate-300">{a.message}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{formatRelativeTime(a.at)}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <CardHeader title="Weather Overview" subtitle="Simulated readings (demo)" />
          <div className="mt-4 space-y-3">
            {mockWeather.slice(0, 5).map((w) => (
              <div key={w.id} className="flex items-center justify-between rounded-lg bg-slate-800/50 px-3 py-2.5">
                <div>
                  <p className="text-sm font-medium text-slate-200">{w.location.label}</p>
                  <p className="text-xs text-slate-500">{w.condition} • Flood risk: <span className="capitalize">{w.floodRisk}</span></p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-slate-200">{w.temperature}°C</p>
                  <p className="text-xs text-slate-500">{w.rainfall}mm rain</p>
                </div>
              </div>
            ))}
            <Link to="/weather" className="block pt-1 text-center text-sm font-medium text-accent-400 hover:underline">
              View weather monitoring →
            </Link>
          </div>
        </Card>
      </div>

      {/* Mini map */}
      <Card padded={false} className="overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-800 text-accent-400">
              <MapPin className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-100">Incident Map</h3>
              <p className="text-xs text-slate-500">All reported incidents (demo data)</p>
            </div>
          </div>
          <Link to="/map" className="text-sm font-medium text-accent-400 hover:underline">
            Open full map →
          </Link>
        </div>
        {loading ? (
          <TableSkeleton rows={4} />
        ) : incidents?.items.length ? (
          <MapIncidentSection incidents={incidents.items} />
        ) : (
          <EmptyState message="No incidents to display." />
        )}
      </Card>
    </div>
  );
}

function MapIncidentSection({ incidents }: { incidents: Incident[] }) {
  return (
    <div className="p-5 pt-0">
      <InteractiveMap incidents={incidents} height="380px" />
    </div>
  );
}

// Re-export so severity badge chips used inline in recent incident list stay consistent
export { SeverityBadge, StatusBadge };
