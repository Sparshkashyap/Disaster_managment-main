import type { Assessment, IncidentSeverity } from '@/types';
import { sleep, randomId } from '@/utils';

const delay = () => sleep(900 + Math.random() * 800);

// SIMULATED assessment — no AI model is connected.
// Results are generated heuristically from incident metadata for demo purposes.
export const mockAssessmentService = {
  async generate(input: {
    incidentId: string;
    severity: IncidentSeverity;
    category: string;
    affectedPeople?: number;
  }): Promise<Assessment> {
    await delay();
    const severityMultiplier: Record<IncidentSeverity, number> = {
      critical: 1.5,
      high: 1.0,
      medium: 0.6,
      low: 0.3,
    };
    const base = severityMultiplier[input.severity] ?? 0.5;
    const population = Math.round((input.affectedPeople ?? 100) * base);
    const areaKm2 = Math.round(base * 8 * 10) / 10;
    const damageLevels = ['minimal', 'moderate', 'severe', 'catastrophic'] as const;
    const damageIdx = Math.min(3, Math.floor(base * 2.2));
    const actions: string[] = [
      `Dispatch ${input.severity === 'critical' ? 'multiple' : 'primary'} response teams to affected zone`,
      'Establish perimeter and evacuate civilians within 500m radius',
      'Coordinate with local hospitals for casualty management',
      'Set up temporary relief shelter and distribute emergency supplies',
    ];
    if (input.category === 'flood') {
      actions.push('Deploy boats for water rescue; monitor river levels');
    }
    if (input.category === 'fire') {
      actions.push('Activate fire suppression units; issue air-quality advisory');
    }
    return {
      id: randomId('asmt'),
      incidentId: input.incidentId,
      affectedAreaKm2: areaKm2,
      populationAtRisk: population,
      expectedSeverity: input.severity,
      infrastructureDamage: damageLevels[damageIdx],
      recommendedActions: actions,
      evacuationZones: ['Zone A — 0 to 500m', 'Zone B — 500m to 1km', 'Zone C — 1km to 2km'],
      generatedAt: new Date().toISOString(),
    };
  },
};
