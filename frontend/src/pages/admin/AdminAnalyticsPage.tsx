import { useMemo } from 'react';
import { FileBarChart, TrendingUp, Users, Truck, AlertCircle, Clock } from 'lucide-react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { useFetch } from '@/hooks/useFetch';
import { incidentService, responderService, resourceService } from '@/services';
import { StatCard } from '@/components/dashboard/StatCard';
import { ChartCard } from '@/components/charts/ChartCard';
import { Card, CardHeader } from '@/components/common/Card';
import { ErrorState, EmptyState } from '@/components/common/States';
import { TableSkeleton } from '@/components/common/LoadingState';
import { categoryConfig } from '@/utils/constants';
import { statusConfig } from '@/utils/constants';
import { formatRelativeTime } from '@/utils';

export default function AdminAnalyticsPage() {
  const incidentsQuery = useFetch(() => incidentService.list({}, 1, 100), []);
  const respondersQuery = useFetch(() => responderService.list(), []);
  const resourcesQuery = useFetch(() => resourceService.list(), []);

  const incidents = incidentsQuery.data?.items ?? [];

  const statusData = useMemo(() => {
    return ['reported', 'verified', 'assigned', 'en_route', 'on_site', 'resolved'].map((s) => ({
      name: statusConfig[s as keyof typeof statusConfig].label,
      count: incidents.filter((i) => i.status === s).length,
    }));
  }, [incidents]);

  const categoryData = useMemo(() => {
    return Object.entries(categoryConfig).map(([key, cfg]) => ({
      name: cfg.label,
      count: incidents.filter((i) => i.category === key).length,
    }));
  }, [incidents]);

  const timelineData = useMemo(() => {
    const byDay: Record<string, number> = {};
    for (let d = 6; d >= 0; d--) {
      const date = new Date();
      date.setDate(date.getDate() - d);
      byDay[date.toLocaleDateString('en-IN', { weekday: 'short' })] = 0;
    }
    incidents.forEach((i) => {
      const day = new Date(i.reportedAt).toLocaleDateString('en-IN', { weekday: 'short' });
      if (day in byDay) byDay[day]++;
    });
    return Object.entries(byDay).map(([day, count]) => ({ day, count }));
  }, [incidents]);

  if (incidentsQuery.error)
    return <ErrorState message={incidentsQuery.error} onRetry={incidentsQuery.refetch} />;

  const affectedTotal = incidents.reduce((sum, i) => sum + (i.affectedPeople ?? 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Analytics</h1>
          <p className="mt-0.5 text-sm text-slate-400">Incident trends and operational metrics (demo data).</p>
        </div>
        <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-medium/40 bg-medium/10 px-2.5 py-0.5 text-xs text-medium">
          Demo data
        </span>
      </div>

      {incidentsQuery.loading ? (
        <TableSkeleton rows={2} />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total Incidents" value={incidents.length} icon={<AlertCircle className="h-5 w-5" />} accent="cyan" />
          <StatCard label="People Affected" value={affectedTotal} icon={<Users className="h-5 w-5" />} accent="amber" />
          <StatCard label="Responders" value={respondersQuery.data?.length ?? 0} icon={<Users className="h-5 w-5" />} accent="blue" />
          <StatCard label="Resources" value={resourcesQuery.data?.length ?? 0} icon={<Truck className="h-5 w-5" />} accent="green" />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard title="Incidents by Status" subtitle="Current distribution (demo)" icon={<FileBarChart className="h-4 w-4" />}>
          {incidentsQuery.loading ? (
            <TableSkeleton rows={3} />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={statusData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={12} allowDecimals={false} />
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#e2e8f0' }} />
                <Bar dataKey="count" fill="#06b6d4" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard title="Reports — last 7 days" subtitle="Daily incident counts (demo)" icon={<TrendingUp className="h-4 w-4" />}>
          {incidentsQuery.loading ? (
            <TableSkeleton rows={3} />
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={timelineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="day" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} allowDecimals={false} />
                <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#e2e8f0' }} />
                <Legend />
                <Line type="monotone" dataKey="count" name="Incidents" stroke="#06b6d4" strokeWidth={2} dot={{ fill: '#06b6d4' }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      <Card>
        <CardHeader title="Category breakdown" subtitle="Which disaster types are most reported (demo data)" icon={<Clock className="h-5 w-5" />} />
        {incidentsQuery.loading ? (
          <TableSkeleton rows={3} />
        ) : categoryData.every((c) => c.count === 0) ? (
          <EmptyState message="No category data." />
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={categoryData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis type="number" stroke="#64748b" fontSize={12} allowDecimals={false} />
              <YAxis type="category" dataKey="name" stroke="#64748b" fontSize={12} width={90} />
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8, color: '#e2e8f0' }} />
              <Bar dataKey="count" fill="#3b82f6" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </Card>

      {/* Recent resolutions */}
      <Card>
        <CardHeader title="Recent activity log" subtitle="Demo data" />
        <ul className="mt-3 divide-y divide-slate-800">
          {incidents.slice(0, 5).map((inc) => (
            <li key={inc.id} className="flex items-center justify-between py-3">
              <div>
                <p className="text-sm text-slate-300">{inc.code} — {inc.title}</p>
                <p className="text-xs text-slate-500">{formatRelativeTime(inc.reportedAt)}</p>
              </div>
              <span className="text-xs capitalize text-slate-400">{inc.status.replace('_', ' ')}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
