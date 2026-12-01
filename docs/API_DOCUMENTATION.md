# DisasterCloud API

Base path: `/api/v1`. Every endpoint returns `{success,data,message,error?}`. JSON dates are ISO-8601. Incident `location` uses `{lat,lng,label}`.

## Authentication

- `POST /auth/register` public; citizen active, responder pending approval, admin rejected unless demo env enables self-registration.
- `POST /auth/login` public; returns `{user,accessToken}` and an httpOnly refresh cookie.
- `POST /auth/refresh`, `/auth/logout`, `/auth/forgot-password`, `/auth/reset-password`; public where noted.
- `GET /auth/me` authenticated.

## Users

Admin: `GET /users`; `PATCH /users/:id/status`; `POST /users/:id/approve`; `POST /users/:id/reject`; all authenticated: `PATCH /users/me`.

## Incidents

- `GET /incidents` role-scoped and paginated; filters status/severity/category/search/assignedResponderId/reportedBy/near/radiusKm/page/pageSize.
- `GET /incidents/map` authenticated; sanitized marker fields only.
- `GET /incidents/:id` ownership-scoped.
- `POST /incidents` citizen/admin; creates `reported` incident and atomic `DC-<year>-<seq>` code.
- `PATCH /incidents/:id/status` admin or assigned responder; `by` is server-derived.
- `POST /incidents/:id/verify`, `/assign`, `/resources`; and `DELETE /incidents/:id/resources/:resourceId` admin.

## Responders/resources

- Responders: `GET /responders`, `/responders/available`, `/responders/:id`; availability/location writes self or admin.
- Resources: authenticated read; admin create/update/delete and deploy/recall/maintenance.

## Notifications/alerts/weather/dashboard

- Own notifications: list/read/read-all.
- Alerts: authenticated list; admin create.
- Weather: current/hazards/history; documented seed fallback without a key.
- Dashboard stats/activity: authenticated; analytics summary admin.

## Assessments/uploads

- `POST /assessments` and `GET /assessments` admin only. Incident data is loaded server-side; Node never trusts client severity/category.
- `POST /uploads/presign` authenticated citizen/admin. JPG/PNG/WebP, max 5 MB, max 5 incident images.

## Errors

400 validation, 401 unauthenticated, 403 forbidden, 404 missing, 409 conflict, 429 rate limit, 500 internal, 503 unavailable dependency. Validation errors include `fieldErrors`.
