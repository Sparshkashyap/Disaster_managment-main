import type { Assessment, IncidentSeverity } from '@/types';
import { apiClient } from '../api/client';

export const realAssessmentService = {
  async generate(input: {incidentId:string;severity:IncidentSeverity;category:string;affectedPeople?:number}): Promise<Assessment> {
    const { data } = await apiClient.post('/assessments', { incidentId: input.incidentId });
    return data.data;
  },
};
