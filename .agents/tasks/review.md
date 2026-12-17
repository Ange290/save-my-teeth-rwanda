# Security hardening, Swagger documentation, and README for SaveMyTeeth Rwanda

Three commits add account-status enforcement to the authenticate middleware, ownership checks to clinic/dentist/clinic-service mutations, full Swagger annotations across all eight modules, and a 334-line README covering deployment, roles, endpoints, and schema.

**Watch for:** (1) **confirmed** — `deleteClinic` has no ownership check; any ADMIN user can delete, but a CLINIC-role user who somehow hits that route (the route guard blocks it at the router level, so this is defense-in-depth only) would bypass the check. More critically, the `deleteClinic` service function accepts no `userId`/`role` arguments at all — the auth gate on the router is the sole protection. (2) **confirmed** — the Swagger doc for `POST /auth/register` describes a response shape `{ user, token }` but `auth.service.register()` returns a bare user object (no token). (3) **confirmed** — `updateUserStatus` in admin.service strips down to five fields in the `select` projection, but the route's Swagger response `$ref`s `UserResponse`, which includes eight fields. (4) **confirmed** — `updateStatus` on second opinions allows a dentist to set `IN_REVIEW` or `RESPONDED`, but neither the Zod schema nor the service enforces `PENDING` as the prerequisite for `IN_REVIEW`, meaning a dentist can flip a `CLOSED` or `RESPONDED` request back to `IN_REVIEW`.

**Verdict**: NEEDS_CHANGES

---

## High-level view

The authenticate middleware now makes two decisions independently: a 401 for a missing or invalid token and a 403 for a non-ACTIVE account. That split is correct. The JWT error handling wraps only the `verifyToken` call, so errors from the `prisma.user.findUnique` call propagate to the global error handler as 500s — expected and consistent with the rest of the codebase.

Ownership checks for clinic and dentist updates follow the same pattern: fetch the record, compare `ownerId`/`userId` to `req.user.id`, short-circuit if the role is ADMIN. The pattern is correct for update paths. The delete paths diverge: `deleteClinic` and `deleteDentist` accept only an `id`, with no `userId` or `role` parameter, so the ownership check lives only on the router's `authorize('ADMIN')` guard. This is structurally sound (ADMINs are the only callers) but leaves the service function with no internal defense-in-depth, unlike the update functions.

The Swagger component schemas in `swagger.ts` match the Prisma models accurately: enum values line up, nullable fields are marked, field names are correct. The `UserResponse` schema correctly omits `passwordHash`. All `$ref` references in route annotations point to schemas that exist in `components.schemas`, so they will resolve in the Swagger UI. One schema-to-response mismatch exists: the `updateUserStatus` admin service uses a `select` projection with five fields, but the Swagger response references `UserResponse` (eight fields). The actual response will be narrower than documented.

The README covers all logically necessary sections: stack, prerequisites, getting started, environment variables, API overview, authentication, roles, endpoint tables (all 27 endpoints listed), database schema, rate limiting, project structure, scripts, testing, security features, and medical disclaimer. All endpoint tables match what the routes actually implement.

The register response description in `auth.routes.ts` Swagger annotation claims a `{ user, token }` shape, but `auth.service.register()` returns only the user (no token is issued at registration). The actual response is `{ success: true, data: <user> }` with no `token` field. Any client following the Swagger spec will look for a token that isn't there.

The second-opinion status lifecycle is partially enforced. The service correctly limits which statuses a dentist can set and verifies assignment. It does not check the current status of the request before allowing a transition, so a dentist can set `IN_REVIEW` on a `CLOSED` request.

---

<details>
<summary>Issues (5)</summary>

1. **Register response shape mismatch** — `auth.routes.ts` Swagger annotation documents `{ user, token }` for `POST /auth/register`, but the service returns only the user object. Fix the Swagger annotation to match the actual response (`data: { $ref: UserResponse }`), or issue a token at registration to match the documented contract.

2. **deleteClinic / deleteDentist lack internal ownership check** — Both service functions accept only `id` and perform no authorization check. They rely entirely on the router's `authorize('ADMIN')` guard. Add `userId` and `role` parameters to these functions and enforce the same ownership/admin check that `updateClinic` and `updateDentist` use, for defense-in-depth.

3. **updateUserStatus response narrower than UserResponse schema** — `admin.service.updateUserStatus` uses `select: { id, fullName, email, role, accountStatus }` (five fields), but the Swagger response `$ref`s `UserResponse`, which includes `phoneNumber`, `createdAt`, and `updatedAt`. Either remove the `select` projection so the full object is returned, or add a `UserStatusUpdateResponse` schema that matches the actual five-field projection.

4. **Second-opinion status transition allows invalid rollbacks** — `updateStatus` does not check the current status before accepting a transition. A dentist can set `IN_REVIEW` on a `CLOSED` request. Add a guard: if `role === 'DENTIST'`, reject the update if the current status is `CLOSED` or `RESPONDED`.

5. **Swagger server base URL missing `/api/v1` prefix** — `swagger.ts` sets `servers: [{ url: 'http://localhost:5000' }]` but all route paths in the annotations are prefixed `/api/v1/...`. The resulting Swagger UI "Try it out" calls will hit `http://localhost:5000/api/v1/auth/register`, which works, but the server entry in the spec is misleading and will generate incorrect `curl` examples. Set `url: 'http://localhost:5000/api/v1'` and strip the prefix from the route annotations, or keep the current URL and annotate it as a known quirk.

</details>

---

<details>
<summary>Details</summary>

### authenticate middleware: 401/403 split and JWT error trapping

The separation of "account not found" (401) from "account not active" (403) is the right semantic split — 401 means unauthenticated, 403 means authenticated but blocked. The `accountStatus !== 'ACTIVE'` check is a string comparison against a Prisma enum value. At runtime the Prisma client returns TypeScript enum members as their string representations, so `'ACTIVE'` matches `AccountStatus.ACTIVE` correctly. No issue here.

### Ownership check correctness for clinics, dentists, and clinic services

`updateClinic` fetches the clinic, then checks `clinic.ownerId !== ownerId` before allowing the mutation. The `ownerId` parameter comes from `req.user!.id`, which is populated by `authenticate` from the database (not from the JWT payload directly — the middleware re-fetches the user after verifying the token). The chain is: JWT → `payload.id` → `prisma.user.findUnique` → `req.user.id`. This means the `ownerId` passed to the service is the live database value, not a staleable JWT claim. The check is correct.

`updateClinicService` follows the same pattern, additionally doing `service.clinic.ownerId !== ownerId` after including the `clinic` relation in the findUnique call. `deleteClinicService` mirrors this pattern, confirmed correct.

The gap is in `deleteClinic` and `deleteDentist`: both accept only `(id: string)` and go straight to `prisma.clinic.delete`. The router guard (`authorize('ADMIN')`) is the sole authorization check. If that guard were accidentally removed or the function were called from a different path, there would be no internal protection. This is a defense-in-depth gap — not a live exploit — but it creates inconsistency with the update functions.

### Register response schema vs. actual response

`auth.routes.ts` Swagger annotation for `POST /auth/register`:
```yaml
data:
  type: object
  properties:
    user: { $ref: '#/components/schemas/UserResponse' }
    token: { type: string }
```

`auth.service.register()` returns `omitPassword(user)` — a flat user object with no `token` field. The controller wraps it as `{ success: true, data: user, message: 'Registration successful' }`. The `data` field is the user directly, not `{ user, token }`. A client that follows the Swagger spec will fail to find a token.

### Admin user list: select projection vs. UserResponse schema

`admin.service.getAllUsers` uses a `select` with `id`, `fullName`, `email`, `phoneNumber`, `role`, `accountStatus`, `createdAt`, `updatedAt` — that's actually eight fields, which matches `UserResponse`. No mismatch here.

`admin.service.updateUserStatus`, however, uses `select: { id: true, fullName: true, email: true, role: true, accountStatus: true }` — five fields, omitting `phoneNumber`, `createdAt`, `updatedAt`. The Swagger response for `PATCH /admin/users/:id/status` references `UserResponse`. Clients expecting all eight fields from that schema will receive five.

### passwordHash stripping coverage

`auth.service` has an `omitPassword` helper used in `register`, `login`, `getMe`, and `updateMe`. Admin's `getAllUsers` uses a `select` projection that never fetches `passwordHash`. `updateUserStatus` uses a `select` projection that also never fetches `passwordHash`. All routes that return user objects either use `omitPassword` or use `select` without `passwordHash`. No leak path found.

### Second-opinion status lifecycle enforcement

The `updateStatusSchema` Zod schema accepts `IN_REVIEW | RESPONDED | CLOSED`. The service adds a role-based restriction: if the caller is a DENTIST, only `IN_REVIEW` or `RESPONDED` are accepted. The service does not check the current `request.status` before applying the update. A dentist assigned to a CLOSED request can set it back to `IN_REVIEW`. Whether this matters depends on product intent, but no guard exists.

### Swagger $ref resolution

All route-level `$ref: '#/components/schemas/...'` references use schema names that are defined in `swagger.ts`: `UserResponse`, `ClinicResponse`, `DentistResponse`, `TreatmentResponse`, `ClinicServiceResponse`, `SecondOpinionRequestResponse`, `EducationResourceResponse`, `ErrorResponse`, `PaginatedMeta`. No dangling references.

### README completeness

The README covers: title/description, technology stack, prerequisites, getting started, environment variables, API overview (module table), authentication, user roles, available endpoints (all 27 routes in 8 modules), database schema, rate limiting, project structure, scripts, running tests, security features, and medical disclaimer. All 15 required sections are present. The endpoint tables list method, path, auth requirement, role, and description for every route.

</details>

---

<details>
<summary>File map</summary>

- `src/middleware/authenticate.ts` — split 401/403 for missing vs. inactive account; wrap JWT errors to prevent 500 leakage
- `src/middleware/authorize.ts` — unchanged from base; role-based guard
- `src/modules/clinics/clinics.service.ts` — added role-aware ownership check to `updateClinic`; `deleteClinic` unchanged (no ownership check)
- `src/modules/clinics/clinics.controller.ts` — passes `req.user!.role` to `updateClinic`
- `src/modules/dentists/dentists.service.ts` — added role-aware ownership check to `updateDentist`; `deleteDentist` unchanged
- `src/modules/dentists/dentists.controller.ts` — passes `req.user!.role` to `updateDentist`
- `src/modules/clinic-services/clinic-services.service.ts` — ownership + admin-bypass checks on both `updateClinicService` and `deleteClinicService`
- `src/modules/clinic-services/clinic-services.controller.ts` — passes `req.user!.role` to update and delete handlers
- `src/modules/second-opinions/second-opinions.routes.ts` — full Swagger annotations added
- `src/config/swagger.ts` — added all eight component schemas; updated description
- `src/app.ts` — rate limit reduced from 15 to 10 req/15 min on auth routes
- `src/modules/admin/admin.routes.ts` — full Swagger annotations added to all 5 admin routes
- `src/modules/auth/auth.routes.ts` — full Swagger annotations added
- `src/modules/clinics/clinics.routes.ts` — full Swagger annotations added
- `src/modules/dentists/dentists.routes.ts` — full Swagger annotations added
- `src/modules/treatments/treatments.routes.ts` — full Swagger annotations added
- `src/modules/clinic-services/clinic-services.routes.ts` — full Swagger annotations added
- `src/modules/education-resources/education-resources.routes.ts` — full Swagger annotations added
- `README.md` — new file; full project documentation

</details>
