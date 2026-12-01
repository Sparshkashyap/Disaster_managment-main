import { USE_MOCK } from './api/client';
import { mockAuthService } from './mock/authService';
import { mockIncidentService } from './mock/incidentService';
import { mockResponderService } from './mock/responderService';
import { mockResourceService } from './mock/resourceService';
import { mockWeatherService } from './mock/weatherService';
import { mockAssessmentService } from './mock/assessmentService';
import { mockNotificationService } from './mock/notificationService';
import { realAuthService } from './real/authService';
import { realIncidentService } from './real/incidentService';
import { realResponderService } from './real/responderService';
import { realResourceService } from './real/resourceService';
import { realWeatherService } from './real/weatherService';
import { realAssessmentService } from './real/assessmentService';
import { realNotificationService } from './real/notificationService';
import { realUserService } from './real/userService';
import { realDashboardService } from './real/dashboardService';
import { realAlertService } from './real/alertService';
import { realUploadService } from './real/uploadService';

// Domain service barrel. When VITE_USE_MOCK is true (default) the mock
// implementations are used. To switch to a real backend, set VITE_USE_MOCK=false
// and replace the real branches below with Axios-backed service implementations.
export const authService = USE_MOCK ? mockAuthService : realAuthService;
export const incidentService = USE_MOCK ? mockIncidentService : realIncidentService;
export const responderService = USE_MOCK ? mockResponderService : realResponderService;
export const resourceService = USE_MOCK ? mockResourceService : realResourceService;
export const weatherService = USE_MOCK ? mockWeatherService : realWeatherService;
export const assessmentService = USE_MOCK ? mockAssessmentService : realAssessmentService;
export const notificationService = USE_MOCK ? mockNotificationService : realNotificationService;
export const userService = USE_MOCK ? null : realUserService;
export const dashboardService = USE_MOCK ? null : realDashboardService;
export const alertService = USE_MOCK ? null : realAlertService;
export const uploadService = USE_MOCK ? null : realUploadService;
