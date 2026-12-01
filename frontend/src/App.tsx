import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import type { UserRole } from '@/types';
import { AuthProvider } from '@/context/AuthContext';
import { UIProvider } from '@/context/UIContext';
import { ProtectedRoute } from '@/routes/ProtectedRoute';
import { AppLayout } from '@/components/layout/AppLayout';
import { ToastContainer } from '@/components/common/ToastContainer';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { LoadingState } from '@/components/common/LoadingState';

// Lazy-loaded route modules (code splitting)
const LandingPage = lazy(() => import('@/pages/landing/LandingPage'));
const LoginPage = lazy(() => import('@/pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('@/pages/auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('@/pages/auth/ForgotPasswordPage'));
const DashboardPage = lazy(() => import('@/pages/dashboard/DashboardPage'));
const MapPage = lazy(() => import('@/pages/map/MapPage'));
const WeatherPage = lazy(() => import('@/pages/weather/WeatherPage'));
const ImpactAssessmentPage = lazy(() => import('@/pages/impact/ImpactAssessmentPage'));
const CitizenDashboardPage = lazy(() => import('@/pages/citizen/CitizenDashboardPage'));
const ReportIncidentPage = lazy(() => import('@/pages/citizen/ReportIncidentPage'));
const MyIncidentsPage = lazy(() => import('@/pages/citizen/MyIncidentsPage'));
const EmergencyAlertsPage = lazy(() => import('@/pages/citizen/EmergencyAlertsPage'));
const ResponderDashboardPage = lazy(() => import('@/pages/responder/ResponderDashboardPage'));
const ResponderIncidentsPage = lazy(() => import('@/pages/responder/ResponderIncidentsPage'));
const ResponderHistoryPage = lazy(() => import('@/pages/responder/ResponderHistoryPage'));
const AdminIncidentsPage = lazy(() => import('@/pages/admin/AdminIncidentsPage'));
const AdminUsersPage = lazy(() => import('@/pages/admin/AdminUsersPage'));
const AdminAnalyticsPage = lazy(() => import('@/pages/admin/AdminAnalyticsPage'));
const ResourcesPage = lazy(() => import('@/pages/resources/ResourcesPage'));
const NotFoundPage = lazy(() => import('@/pages/errors/NotFoundPage'));
const UnauthorizedPage = lazy(() => import('@/pages/errors/UnauthorizedPage'));

function withGuard(children: ReactNode, allowedRoles?: UserRole[]) {
  return <ProtectedRoute allowedRoles={allowedRoles}>{children}</ProtectedRoute>;
}

function AppRoutes() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-slate-950">
          <LoadingState />
        </div>
      }
    >
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />

        {/* Shared (any signed-in role) */}
        <Route path="/map" element={withGuard(<AppLayout><MapPage /></AppLayout>)} />
        <Route path="/weather" element={withGuard(<AppLayout><WeatherPage /></AppLayout>)} />
        <Route path="/impact-assessment" element={withGuard(<AppLayout><ImpactAssessmentPage /></AppLayout>, ['admin'])} />
        <Route path="/resources" element={withGuard(<AppLayout><ResourcesPage /></AppLayout>, ['admin','responder'])} />

        {/* Citizen */}
        <Route
          path="/citizen"
          element={withGuard(<AppLayout><CitizenDashboardPage /></AppLayout>, ['citizen'])}
        />
        <Route
          path="/citizen/report"
          element={withGuard(<AppLayout><ReportIncidentPage /></AppLayout>, ['citizen'])}
        />
        <Route
          path="/citizen/incidents"
          element={withGuard(<AppLayout><MyIncidentsPage /></AppLayout>, ['citizen'])}
        />
        <Route
          path="/citizen/alerts"
          element={withGuard(<AppLayout><EmergencyAlertsPage /></AppLayout>, ['citizen'])}
        />

        {/* Responder */}
        <Route
          path="/responder"
          element={withGuard(<AppLayout><ResponderDashboardPage /></AppLayout>, ['responder'])}
        />
        <Route
          path="/responder/incidents"
          element={withGuard(<AppLayout><ResponderIncidentsPage /></AppLayout>, ['responder'])}
        />
        <Route
          path="/responder/history"
          element={withGuard(<AppLayout><ResponderHistoryPage /></AppLayout>, ['responder'])}
        />

        {/* Admin */}
        <Route
          path="/dashboard"
          element={withGuard(<AppLayout><DashboardPage /></AppLayout>, ['admin'])}
        />
        <Route
          path="/admin/incidents"
          element={withGuard(<AppLayout><AdminIncidentsPage /></AppLayout>, ['admin'])}
        />
        <Route
          path="/admin/users"
          element={withGuard(<AppLayout><AdminUsersPage /></AppLayout>, ['admin'])}
        />
        <Route
          path="/admin/analytics"
          element={withGuard(<AppLayout><AdminAnalyticsPage /></AppLayout>, ['admin'])}
        />

        <Route path="/404" element={<NotFoundPage />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <UIProvider>
        <AuthProvider>
          <BrowserRouter>
            <AppRoutes />
            <ToastContainer />
          </BrowserRouter>
        </AuthProvider>
      </UIProvider>
    </ErrorBoundary>
  );
}
