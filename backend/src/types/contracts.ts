export type UserRole = 'citizen' | 'responder' | 'admin';
export type IncidentSeverity = 'critical' | 'high' | 'medium' | 'low';
export type IncidentStatus = 'reported' | 'verified' | 'assigned' | 'en_route' | 'on_site' | 'resolved';
export type IncidentCategory = 'flood' | 'fire' | 'earthquake' | 'cyclone' | 'landslide' | 'other';
export type ResponderStatus = 'available' | 'busy' | 'off_duty';
export type ResourceType = 'ambulance' | 'fire_truck' | 'rescue_team' | 'medical_supplies' | 'shelter' | 'rescue_equipment';
export type ResourceStatus = 'available' | 'deployed' | 'maintenance';

export interface GeoPoint { lat: number; lng: number; label: string }
export interface IncidentImage { id: string; name: string; url: string; size: number; type: string }
export interface StatusUpdate { id: string; status: IncidentStatus; note: string; at: string; by: string }
export interface User {
  id: string; name: string; email: string; role: UserRole; phone?: string; avatarUrl?: string;
  approved?: boolean; agency?: string; specialization?: string; availability?: ResponderStatus;
  locationLabel?: string; active?: boolean; createdAt: string;
}
export interface Incident {
  id: string; code: string; title: string; description: string; category: IncidentCategory;
  severity: IncidentSeverity; status: IncidentStatus; location: GeoPoint; reportedBy: string;
  reportedByName?: string; reportedAt: string; images: IncidentImage[]; assignedResponderId?: string;
  resourceIds: string[]; statusHistory: StatusUpdate[]; affectedPeople?: number;
}
export interface Responder {
  id: string; name: string; agency: string; specialization: string; availability: ResponderStatus;
  location: GeoPoint; currentIncidentId?: string; phone: string; rating: number;
}
export interface Resource {
  id: string; name: string; type: ResourceType; status: ResourceStatus; location: GeoPoint;
  assignedIncidentId?: string; capacity?: number; stock?: number; unit?: string;
}
export interface Notification {
  id: string; title: string; message: string; type: 'info' | 'warning' | 'critical' | 'success';
  read: boolean; at: string; link?: string;
}
export interface WeatherReading {
  id: string; location: GeoPoint; temperature: number; rainfall: number; windSpeed: number;
  floodRisk: 'low' | 'moderate' | 'high' | 'severe'; condition: string; at: string;
}
export interface HazardWarning {
  id: string; title: string; level: 'watch' | 'alert' | 'warning'; area: string;
  description: string; issuedAt: string; expiresAt: string;
}
export interface Assessment {
  id: string; incidentId: string; affectedAreaKm2: number; populationAtRisk: number;
  expectedSeverity: IncidentSeverity; infrastructureDamage: 'minimal' | 'moderate' | 'severe' | 'catastrophic';
  recommendedActions: string[]; evacuationZones: string[]; generatedAt: string;
  method?: string; modelVersion?: string; uncertainty?: string; limitations?: string; disclaimer?: string;
}
export interface ActivityEntry { id: string; type: 'incident' | 'assignment' | 'status' | 'resource' | 'user'; message: string; at: string }
export interface Paginated<T> { items: T[]; total: number; page: number; pageSize: number; totalPages: number }
export interface ApiResponse<T> { success: boolean; data: T; message: string; error?: string }
export interface KpiStats {
  totalIncidents: number; activeEmergencies: number; critical: number; availableResponders: number;
  resourcesDeployed: number; resolved: number;
}
