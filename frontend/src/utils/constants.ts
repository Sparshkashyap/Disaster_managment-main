import type {
  IncidentCategory,
  IncidentSeverity,
  IncidentStatus,
  ResourceType,
} from '@/types';

export const severityConfig: Record<
  IncidentSeverity,
  { label: string; color: string; bg: string; border: string; text: string; dot: string }
> = {
  critical: {
    label: 'Critical',
    color: 'critical',
    bg: 'bg-critical/15',
    border: 'border-critical/40',
    text: 'text-critical',
    dot: 'bg-critical',
  },
  high: {
    label: 'High',
    color: 'high',
    bg: 'bg-high/15',
    border: 'border-high/40',
    text: 'text-high',
    dot: 'bg-high',
  },
  medium: {
    label: 'Medium',
    color: 'medium',
    bg: 'bg-medium/15',
    border: 'border-medium/40',
    text: 'text-medium',
    dot: 'bg-medium',
  },
  low: {
    label: 'Low',
    color: 'low',
    bg: 'bg-low/15',
    border: 'border-low/40',
    text: 'text-low',
    dot: 'bg-low',
  },
};

export const statusConfig: Record<
  IncidentStatus,
  { label: string; bg: string; text: string; border: string }
> = {
  reported: {
    label: 'Reported',
    bg: 'bg-slate-700/50',
    text: 'text-slate-300',
    border: 'border-slate-600',
  },
  verified: {
    label: 'Verified',
    bg: 'bg-info/15',
    text: 'text-info',
    border: 'border-info/40',
  },
  assigned: {
    label: 'Assigned',
    bg: 'bg-accent-500/15',
    text: 'text-accent-300',
    border: 'border-accent-500/40',
  },
  en_route: {
    label: 'En route',
    bg: 'bg-warning/15',
    text: 'text-warning',
    border: 'border-warning/40',
  },
  on_site: {
    label: 'On site',
    bg: 'bg-accent-400/15',
    text: 'text-accent-300',
    border: 'border-accent-400/40',
  },
  resolved: {
    label: 'Resolved',
    bg: 'bg-safe/15',
    text: 'text-safe',
    border: 'border-safe/40',
  },
};

export const categoryConfig: Record<
  IncidentCategory,
  { label: string; icon: string }
> = {
  flood: { label: 'Flood', icon: 'Waves' },
  fire: { label: 'Fire', icon: 'Flame' },
  earthquake: { label: 'Earthquake', icon: 'Activity' },
  cyclone: { label: 'Cyclone', icon: 'Wind' },
  landslide: { label: 'Landslide', icon: 'Mountain' },
  other: { label: 'Other', icon: 'AlertTriangle' },
};

export const resourceTypeConfig: Record<
  ResourceType,
  { label: string; icon: string }
> = {
  ambulance: { label: 'Ambulance', icon: 'Ambulance' },
  fire_truck: { label: 'Fire Truck', icon: 'Truck' },
  rescue_team: { label: 'Rescue Team', icon: 'Users' },
  medical_supplies: { label: 'Medical Supplies', icon: 'Package' },
  shelter: { label: 'Shelter', icon: 'Home' },
  rescue_equipment: { label: 'Rescue Equipment', icon: 'Wrench' },
};

export const severityOrder: IncidentSeverity[] = ['critical', 'high', 'medium', 'low'];
export const statusFlow: IncidentStatus[] = [
  'reported',
  'verified',
  'assigned',
  'en_route',
  'on_site',
  'resolved',
];

export const incidentCategories: IncidentCategory[] = [
  'flood',
  'fire',
  'earthquake',
  'cyclone',
  'landslide',
  'other',
];

export const resourceTypes: ResourceType[] = [
  'ambulance',
  'fire_truck',
  'rescue_team',
  'medical_supplies',
  'shelter',
  'rescue_equipment',
];
