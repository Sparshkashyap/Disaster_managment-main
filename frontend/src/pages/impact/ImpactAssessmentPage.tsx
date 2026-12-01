import { useState } from 'react';
import { Brain, Info, AlertTriangle } from 'lucide-react';
import { Card, CardHeader } from '@/components/common/Card';
import { Button } from '@/components/common/Button';
import { SeverityBadge } from '@/components/common/SeverityBadge';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EmptyState, ErrorState } from '@/components/common/States';
import { Skeleton } from '@/components/common/LoadingState';
import { useFetch } from '@/hooks/useFetch';
import { incidentService, assessmentService } from '@/services';
import { useUI } from '@/context/UIContext';
import { formatDateTime } from '@/utils';
import type { Incident, Assessment } from '@/types';

const damageStyles: Record<string, string> = {
  minimal: 'text-safe',
  moderate: 'text-medium',
  severe: 'text-high',
  catastrophic: 'text-critical',
};

function AssessmentSkeleton() {
  return (
    <Card>
      <div className="space-y-4">
        <Skeleton className="h-6 w-1/3" />
        <div className="grid gap-3 sm:grid-cols-3">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-24 w-full" />
      </div>
    </Card>
  );
}

export default function ImpactAssessmentPage() {
  const { data, loading, error, refetch } = useFetch(() => incidentService.list({}, 1, 100), []);
  const { toast } = useUI();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [assessment, setAssessment] = useState<Assessment | null>(null);
  const [generating, setGenerating] = useState(false);

  const incidents = data?.items ?? [];
  const selected = incidents.find((i) => i.id === selectedId) ?? null;

  async function generate() {
    if (!selected) return;
    setGenerating(true);
    setAssessment(null);
    try {
      const result = await assessmentService.generate({
        incidentId: selected.id,
        severity: selected.severity,
        category: selected.category,
        affectedPeople: selected.affectedPeople,
      });
      setAssessment(result);
      toast({ type: 'success', title: 'Simulated assessment generated' });
    } catch (e) {
      toast({
        type: 'error',
        title: 'Assessment failed',
        message: e instanceof Error ? e.message : 'Please try again.',
      });
    } finally {
      setGenerating(false);
    }
  }

  if (error) {
    return <ErrorState message={error} onRetry={refetch} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">AI Impact Assessment</h1>
          <p className="mt-1 text-sm text-slate-400">
            Estimate an incident's impact: affected area, population at risk, infrastructure damage
            and recommended actions.
          </p>
        </div>
        <span className="rounded-md border border-high/40 bg-high/10 px-2 py-1 text-xs font-medium text-high">
          Simulated
        </span>
      </div>

      <div className="flex items-start gap-2.5 rounded-lg border border-medium/40 bg-medium/10 p-4">
        <Info className="mt-0.5 h-5 w-5 flex-shrink-0 text-medium" />
        <p className="text-sm text-slate-300">
          <strong>Simulated AI assessment. No AI model is connected.</strong> Results are
          heuristically generated from incident metadata for demonstration only and must not be used
          for operational decisions.
        </p>
      </div>

      {loading ? (
        <AssessmentSkeleton />
      ) : incidents.length === 0 ? (
        <EmptyState
          title="No incidents available"
          message="There are no incidents to assess yet."
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader
              title="Select an incident"
              subtitle="Choose the incident to assess"
            />
            <ul className="max-h-96 space-y-2 overflow-y-auto pr-1" role="listbox" aria-label="Incidents">
              {incidents.map((inc: Incident) => (
                <li key={inc.id}>
                  <button
                    onClick={() => {
                      setSelectedId(inc.id);
                      setAssessment(null);
                    }}
                    aria-selected={selectedId === inc.id}
                    role="option"
                    className={`w-full rounded-lg border p-3 text-left transition-colors ${
                      selectedId === inc.id
                        ? 'border-accent-500/60 bg-accent-500/10'
                        : 'border-slate-700 hover:border-slate-600 hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs text-slate-400">{inc.code}</span>
                      <SeverityBadge severity={inc.severity} />
                    </div>
                    <p className="mt-1 truncate text-sm font-medium text-slate-200">{inc.title}</p>
                    <p className="truncate text-xs text-slate-500">{inc.location.label}</p>
                  </button>
                </li>
              ))}
            </ul>
          </Card>

          <div className="space-y-4">
            {selected ? (
              <>
                <Card>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-mono text-xs text-slate-400">{selected.code}</p>
                      <h3 className="font-semibold text-slate-100">{selected.title}</h3>
                    </div>
                    <div className="flex items-center gap-2">
                      <SeverityBadge severity={selected.severity} />
                      <StatusBadge status={selected.status} />
                    </div>
                  </div>
                  <Button
                    onClick={generate}
                    disabled={generating}
                    className="mt-4 w-full sm:w-auto"
                    leftIcon={<Brain className="h-4 w-4" />}
                  >
                    {generating ? 'Assessing…' : 'Run simulated assessment'}
                  </Button>
                </Card>

                {generating && <AssessmentSkeleton />}

                {assessment && !generating && (
                  <Card>
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold text-slate-100">Assessment result</h3>
                      <span className="text-xs text-slate-500">
                        Generated {formatDateTime(assessment.generatedAt)}
                      </span>
                    </div>

                    <div className="mt-4 grid gap-3 sm:grid-cols-3">
                      <div className="rounded-lg bg-slate-800/60 p-3 text-center">
                        <p className="text-xl font-bold text-accent-400">
                          {assessment.affectedAreaKm2} km²
                        </p>
                        <p className="text-[11px] text-slate-500">Affected area (est.)</p>
                      </div>
                      <div className="rounded-lg bg-slate-800/60 p-3 text-center">
                        <p className="text-xl font-bold text-critical">
                          {assessment.populationAtRisk.toLocaleString('en-IN')}
                        </p>
                        <p className="text-[11px] text-slate-500">Population at risk (est.)</p>
                      </div>
                      <div className="rounded-lg bg-slate-800/60 p-3 text-center">
                        <p
                          className={`text-xl font-bold capitalize ${damageStyles[assessment.infrastructureDamage] ?? ''}`}
                        >
                          {assessment.infrastructureDamage}
                        </p>
                        <p className="text-[11px] text-slate-500">Infrastructure damage</p>
                      </div>
                    </div>

                    <div className="mt-4">
                      <h4 className="text-sm font-semibold text-slate-300">Recommended actions</h4>
                      <ul className="mt-2 space-y-1.5">
                        {assessment.recommendedActions.map((a, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm text-slate-300">
                            <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-accent-400" />
                            {a}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-4">
                      <h4 className="text-sm font-semibold text-slate-300">
                        Suggested evacuation zones
                      </h4>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {assessment.evacuationZones.map((z) => (
                          <span
                            key={z}
                            className="rounded-full border border-slate-600 bg-slate-800 px-3 py-1 text-xs text-slate-300"
                          >
                            {z}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 flex items-start gap-2 rounded-lg bg-slate-800/60 p-3">
                      <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0 text-medium" />
                      <p className="text-xs text-slate-400">
                        Not for operational decisions — simulated output for academic
                        demonstration.
                      </p>
                    </div>
                  </Card>
                )}
              </>
            ) : (
              <EmptyState
                icon={<Brain className="h-7 w-7" />}
                title="Select an incident"
                message="Pick an incident from the list to run a simulated impact assessment."
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
