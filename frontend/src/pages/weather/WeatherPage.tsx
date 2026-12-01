import { CloudRain, Thermometer, Wind, Droplets, AlertTriangle } from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { Card } from '@/components/common/Card';
import { StatCard } from '@/components/dashboard/StatCard';
import { ChartCard } from '@/components/charts/ChartCard';
import { useFetch } from '@/hooks/useFetch';
import { weatherService } from '@/services';

const floodRiskStyles: Record<string, string> = {
  low: 'text-safe border-safe/40 bg-safe/10',
  moderate: 'text-medium border-medium/40 bg-medium/10',
  high: 'text-high border-high/40 bg-high/10',
  severe: 'text-critical border-critical/40 bg-critical/10',
};

const warningLevelStyles: Record<string, string> = {
  watch: 'border-medium/40 bg-medium/10 text-medium',
  alert: 'border-high/40 bg-high/10 text-high',
  warning: 'border-critical/40 bg-critical/10 text-critical',
};

export default function WeatherPage() {
  const { data: current, loading } = useFetch(() => weatherService.current(), []);
  const { data: hazards } = useFetch(() => weatherService.hazards(), []);
  const { data: history } = useFetch(() => weatherService.history(), []);

  const readings = current ?? [];
  const avgTemp = readings.length
    ? Math.round(readings.reduce((s, r) => s + r.temperature, 0) / readings.length)
    : 0;
  const avgRain = readings.length
    ? Math.round(readings.reduce((s, r) => s + r.rainfall, 0) / readings.length)
    : 0;
  const maxWind = readings.reduce((s, r) => Math.max(s, r.windSpeed), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Weather &amp; Hazard Monitoring</h1>
          <p className="mt-1 text-sm text-slate-400">
            Conditions and hazard warnings across monitored regions. Until a real weather API (IMD
            or OpenWeather) is connected, all values are simulated.
          </p>
        </div>
        <span className="rounded-md border border-medium/40 bg-medium/10 px-2 py-1 text-xs font-medium text-medium">
          Simulated data
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Average temperature" value={`${avgTemp}°C`} icon={<Thermometer className="h-5 w-5" />} accent="cyan" />
        <StatCard label="Average rainfall" value={`${avgRain} mm`} icon={<Droplets className="h-5 w-5" />} accent="blue" />
        <StatCard label="Peak wind speed" value={`${maxWind} km/h`} icon={<Wind className="h-5 w-5" />} accent="amber" />
        <StatCard
          label="Active hazard warnings"
          value={hazards?.length ?? 0}
          icon={<AlertTriangle className="h-5 w-5" />}
          accent="red"
        />
      </div>

      {loading ? (
        <Card>
          <div className="flex h-64 items-center justify-center text-sm text-slate-400">
            Loading weather…
          </div>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {readings.map((r) => (
            <Card key={r.id}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-slate-100">{r.location.label}</h3>
                  <p className="text-xs text-slate-500">{r.condition}</p>
                </div>
                <span
                  className={`rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${floodRiskStyles[r.floodRisk]}`}
                >
                  Flood risk: {r.floodRisk}
                </span>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                <div className="rounded-lg bg-slate-800/60 p-3">
                  <Thermometer className="mx-auto h-4 w-4 text-accent-400" />
                  <p className="mt-1 text-lg font-bold text-slate-100">{r.temperature}°C</p>
                  <p className="text-[11px] text-slate-500">Temp</p>
                </div>
                <div className="rounded-lg bg-slate-800/60 p-3">
                  <Droplets className="mx-auto h-4 w-4 text-low" />
                  <p className="mt-1 text-lg font-bold text-slate-100">{r.rainfall} mm</p>
                  <p className="text-[11px] text-slate-500">Rainfall</p>
                </div>
                <div className="rounded-lg bg-slate-800/60 p-3">
                  <Wind className="mx-auto h-4 w-4 text-medium" />
                  <p className="mt-1 text-lg font-bold text-slate-100">{r.windSpeed}</p>
                  <p className="text-[11px] text-slate-500">km/h wind</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {history && history.length > 0 && (
        <ChartCard
          title="7-day rainfall & temperature history"
          subtitle="Simulated historical trend (demo data)"
          icon={<CloudRain className="h-5 w-5" />}
        >
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={history} margin={{ top: 8, right: 12, bottom: 0, left: -12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    background: '#1e293b',
                    border: '1px solid #334155',
                    borderRadius: 8,
                    color: '#e2e8f0',
                  }}
                />
                <Legend />
                <Line type="monotone" dataKey="rainfall" name="Rainfall (mm)" stroke="#06b6d4" strokeWidth={2} dot />
                <Line type="monotone" dataKey="temperature" name="Temp (°C)" stroke="#f59e0b" strokeWidth={2} dot />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      )}

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-100">Hazard warnings</h2>
        {(hazards ?? []).map((h) => {
          const style = warningLevelStyles[h.level];
          return (
            <Card key={h.id} className={`border ${style.split(' ')[0]} ${style.split(' ')[1]}`}>
              <div className="flex flex-wrap items-center gap-3">
                <AlertTriangle className={`h-5 w-5 ${style.split(' ')[2]}`} />
                <h3 className="font-semibold text-slate-100">{h.title}</h3>
                <span className={`rounded-full border px-2.5 py-0.5 text-xs font-medium uppercase ${style}`}>
                  {h.level}
                </span>
              </div>
              <p className="mt-2 text-sm text-slate-300">{h.description}</p>
              <p className="mt-2 text-xs text-slate-500">Affected area: {h.area}</p>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
