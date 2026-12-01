# DisasterCloud — Backend ↔ Frontend Integration

**Status:** Analysis complete. Backend implementation in progress.
**Date:** 2026-11-26
**Source of truth:** the existing React frontend (`frontend`) and the approved project synopsis.
**Rule:** frontend types and service signatures are the contract. Changes are additive-only unless explicitly documented below.

## 1. Frontend snapshot

- React 19, TypeScript, Vite 7, Tailwind 4
- `react-router-dom` 7
- `react-hook-form` 7, Zod 4, `@hookform/resolvers` 7
- Axios for HTTP, Leaflet/React-Leaflet for maps, Recharts for charts
- `@supabase/supabase-js` is unused and must be removed
- Environment variables: `VITE_API_BASE_URL`, `VITE_USE_MOCK`
- Scripts: `dev`, `build`, `lint`, `typecheck`

Key frontend files: `src/types/index.ts`, `src/services/index.ts`, `src/services/api/client.ts`, `src/services/mock/*.ts`, `src/data/*.ts`, `src/context/AuthContext.tsx`, `src/routes/ProtectedRoute.tsx`, `src/hooks/useFetch.ts`, pages, and components.

### 1.1 API client

The existing Axios client adds `dc_auth_token` as a bearer token and normalizes response errors using `response.data.message`. It has no 401 refresh behavior and the old default base URL is a placeholder. The backend will send a human-readable `message` on every error and the real services will unwrap `{success,data,message,error?}`.

## 2. Service contract inventory

### 2.1 Auth

| Frontend method | Return type | Backend operation |
|---|---|---|
| `login({email,password})` | `User` | `POST /api/v1/auth/login` |
| `register(payload)` | `User` | `POST /api/v1/auth/register` |
| `logout()` | `void` | `POST /api/v1/auth/logout` |
| `getCurrentUser()` | `User | null` | Cached synchronous localStorage read; `GET /auth/me` validates/refreshes |
| `forgotPassword(email)` | `{message}` | `POST /api/v1/auth/forgot-password` |

Login/register return the frontend `User` after the real service stores `dc_auth_token` from `{user,accessToken}`.

### 2.2 Incidents

| Frontend method | Return type | Backend operation |
|---|---|---|
| `list(q,page,pageSize)` | `Paginated<Incident>` | `GET /incidents` |
| `get(id)` | `Incident` | `GET /incidents/:id` |
| `create(payload)` | `Incident` | `POST /incidents` |
| `updateStatus(id,status,note,by)` | `Incident` | `PATCH /incidents/:id/status`; `by` is ignored |
| `assignResponder(id,responderId,by)` | `Incident` | `POST /incidents/:id/assign`; `by` ignored |
| `allocateResource(id,resourceId)` | `Incident` | `POST /incidents/:id/resources` |
| `deallocateResource(id,resourceId)` | `Incident` | `DELETE /incidents/:id/resources/:resourceId` |

Query fields are `status`, `severity`, `category`, `search`, `assignedResponderId`, `reportedBy`, plus `near`, `radiusKm`, `page`, and `pageSize`.

### 2.3 Responders and resources

- `responderService.list(search?) -> Responder[]`: `GET /responders`
- `available() -> Responder[]`: `GET /responders/available`
- `setAvailability(id,availability) -> Responder`: `PATCH /responders/:id/availability`
- `resourceService.list(search?) -> Resource[]`: `GET /resources`
- `deploy(id,incidentId) -> Resource`: `POST /resources/:id/deploy`
- `recall(id) -> Resource`: `POST /resources/:id/recall`
- `setMaintenance(id) -> Resource`: `POST /resources/:id/maintenance`

Responders and resources remain plain arrays in real-service adapters even though backend pagination is possible internally.

### 2.4 Weather, assessments, and notifications

- `weather.current() -> WeatherReading[]`: `GET /weather/current`
- `weather.hazards() -> HazardWarning[]`: `GET /weather/hazards`
- `weather.history() -> {day,rainfall,temperature}[]`: `GET /weather/history`
- `assessment.generate(input) -> Assessment`: `POST /assessments`; client severity/category/affectedPeople are ignored
- `notification.list() -> Notification[]`: `GET /notifications`
- `markRead(id) -> void`: `PATCH /notifications/:id/read`
- `markAllRead() -> void`: `POST /notifications/read-all`

## 3. Consumer analysis

- Incident list is used by admin, responder, citizen, dashboard, map, impact, and resource pages.
- Dashboard and analytics currently derive totals, charts, and timelines in the client.
- Responder dashboard finds the responder with `responder.id === user.id` and filters assigned incidents/resources.
- Admin incidents page verifies, assigns, and allocates resources.
- Report page creates incidents and currently supplies `reportedBy` plus blob URLs.
- `Navbar` fetches notifications and marks them read.
- `AdminUsersPage` imports static `mockUsers` and has no real user service.
- `EmergencyAlertsPage` imports static hazard warnings directly.
- `MapPage` uses full incident records and must instead use sanitized markers.
- `DashboardPage` uses static activity and weather data and must use backend data in real mode.

## 4. API envelope and frontend mapping

Every endpoint returns:

```json
{
  "success": true,
  "data": {},
  "message": "Operation completed"
}
```

Errors use the same envelope with `success:false`, `message`, optional `error`, and field details.

Lists are `{items,total,page,pageSize,totalPages}`. `pageSize` is capped at 100. Mongo `_id`, `__v`, password hashes, refresh token values, and reset tokens are never returned.

## 5. Authentication and authorization

JWT access tokens are 15 minutes and refresh tokens are 7 days. Refresh tokens are stored hashed in MongoDB, rotated, and sent using an httpOnly cookie. The frontend also stores the access token in `dc_auth_token` for compatibility. Cached users use `dc_session_user`.

- Citizens are active immediately.
- Responders log in while `approved:false` and see the frontend pending-approval state.
- Admin self-registration is forbidden unless `ALLOW_ADMIN_SELF_REGISTER=true`.
- Deactivated users cannot log in.
- Responder and citizen incident scoping is server-enforced.
- Admin is required for assignment, allocation, alerts, users, assessments, and analytics.

## 6. Data mapping

- Mongo `_id` is serialized as frontend `id`.
- `GeoPoint` uses `{lat,lng,label}` in API and `{type:'Point',coordinates:[lng,lat],label}` in MongoDB.
- Incident code is `DC-<year>-<3-digit sequence>` from an atomic counter.
- `reportedBy` is a user ID. `reportedByName` is optional and additive.
- `Responder.id` equals `User.id`.
- Responder availability is stored once on the User and projected into the Responder view.
- Status history `by` is a display name captured from the verified JWT user.
- Incident and assessment dates are ISO-8601 strings.
- Private upload reads use short-lived signed URLs.

## 7. Lifecycle and workflows

`reported -> verified -> assigned -> en_route -> on_site -> resolved`

- Admin may verify, assign, resolve, and perform corrective transitions.
- Responders may advance only their own assigned incidents.
- Assignment sets `assigned`, responder `busy`, and `currentIncidentId`.
- Resolution releases assigned resources and makes the responder available.
- Resource allocation and deallocation are transactional, idempotent, and consistent with `incident.resourceIds`.

## 8. Known mismatches and resolutions

1. `services/index.ts` has mock implementations in both branches; add real adapters and switch on `VITE_USE_MOCK`.
2. Mock responses are raw; real adapters unwrap API envelope data.
3. Mock responder IDs mix `r_*` and `u_responder_*`; seed all responders with User IDs and placeholder non-login accounts where needed.
4. Admin incident UI prints `reportedBy` raw; add `reportedByName`.
5. `AdminUsersPage` is static; add `userService` and database-backed actions.
6. Alerts and activity are static; add `alertService`/weather alerts and real activity collection.
7. MapPage exposes full incident records; use `/incidents/map` minimal markers.
8. Allocation makes two calls; both endpoints update consistent state transactionally and are idempotent.
9. Status and assignment `by` values are ignored; server sets audit identity.
10. Assessment input metadata is ignored; Node loads and assesses the incident itself.
11. Blob URLs are incompatible with real storage; use presigned upload and send `IncidentImage` metadata.
12. Axios default URL and `.env.example` are updated to `http://localhost:5000/api/v1`.
13. Notifications are global in mock data; backend is per-user.
14. `@supabase/supabase-js` is unused and removed.

## 9. Endpoint contract

### Auth

- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh`
- `POST /auth/logout`
- `POST /auth/forgot-password`
- `POST /auth/reset-password`
- `GET /auth/me`

### Users

- `GET /users`
- `PATCH /users/:id/status`
- `POST /users/:id/approve`
- `POST /users/:id/reject`
- `PATCH /users/me`

### Incidents

- `GET /incidents`
- `GET /incidents/map`
- `GET /incidents/:id`
- `POST /incidents`
- `PATCH /incidents/:id/status`
- `POST /incidents/:id/verify`
- `POST /incidents/:id/assign`
- `POST /incidents/:id/resources`
- `DELETE /incidents/:id/resources/:resourceId`

### Other resources

- Responders: list, available, detail, availability/location updates
- Resources: list/create/update/delete, deploy/recall/maintenance
- Notifications: list/read/read-all
- Alerts: admin create/public authenticated list
- Weather: current/hazards/history
- Dashboard: stats/activity
- Analytics: admin summary
- Assessments: create/list
- Uploads: presign
- Health: health/ready

## 10. Frontend integration plan

1. Add real service adapters with mock-compatible signatures.
2. Replace mock branches in `src/services/index.ts`.
3. Add refresh-once 401 handling and environment defaults.
4. Cache and restore user/approval state, then validate with `/auth/me`.
5. Patch `ProtectedRoute`, `AdminUsersPage`, `MapPage`, alert/activity/dashboard consumers.
6. Implement real-mode presigned uploads while preserving blob previews in mock mode.
7. Add `useRealtime` and remove Supabase dependency.

## 11. Security and infrastructure requirements

- Helmet, CORS allowlist, strict auth throttling, body limits, noSQL sanitization
- Zod validation for every body/query/param
- bcrypt cost >= 10
- Pino structured logging without secrets
- 2dsphere incident, responder, and resource indexes
- Mongo transactions with replica-set support
- S3/MinIO/local storage behind a StorageService interface
- In-process event bus locally; SNS/SQS adapters for AWS
- Socket.IO locally; API Gateway WebSocket adapter interface for AWS
- No AWS resources will be created or deployed without explicit approval

## 12. Local development and verification

Local MongoDB must run as a single-node replica set. Tests use mongodb-memory-server in replica-set mode. The frontend mock mode remains independent of the backend. Real mode requires a running API and MongoDB.

This document is the integration checkpoint: implementation must not alter frontend field names or REST method signatures without a documented additive change.
