# Implementation Plan — Phases 4, 5, and 8

## Audit Summary

Before each item, here is what the code-read found:

**4.1 Authorization gaps:** All six checks are already implemented correctly. `getClinicById` and `getDentistById` both filter `verificationStatus: 'VERIFIED'` via `findFirst`. `createClinicService`, `updateClinicService`, and `deleteClinicService` all verify `clinic.ownerId === ownerId` before proceeding. `updateStatus` and `respondToRequest` both look up the dentist by `userId` and compare `request.dentistId !== dentist.id`. **No code changes needed for 4.1.**

**4.2 Input sanitization:** Every mutating route uses `validate(schema)` middleware. No `$queryRaw` or `$executeRaw` calls exist anywhere in the codebase. **No code changes needed for 4.2.**

**4.3 Response sanitization:** `auth.service.ts` has an `omitPassword()` helper called in `register`, `login`, `getMe`, and `updateMe`. `admin.service.ts` uses Prisma `select` to exclude `passwordHash` in every query. **No code changes needed for 4.3.**

**4.4 Rate limiting:** Rate limiter is wired to `/api/v1/auth` in `app.ts`, covering both register and login. Bug: `max` is set to `15` instead of the required `10`.

**4.5 HTTP headers:** `helmet()` and `cors({ origin: env.CORS_ORIGIN })` are both present in `app.ts`. **No changes needed.**

**4.6 JWT / account status:** `authenticate.ts` checks `user.accountStatus !== 'ACTIVE'` but throws a `401` (AppError with 401). The spec requires a `403` for inactive accounts. Bug: status code is wrong.

**4.7 Admin route protection:** `admin.routes.ts` uses `router.use(authenticate, authorize('ADMIN'))` which applies to every route registered on that router. **No changes needed.**

**Phase 5 — Swagger:** Nine component schemas are entirely absent from `swagger.ts`. Existing JSDoc annotations on routes are incomplete: missing `requestBody` on all POST/PATCH routes, missing full `parameters` entries, and missing `400`/`500` response entries. All route files need expanded Swagger JSDoc.

**Phase 8 — README:** `README.md` does not exist.

---

## Plan

- [ ] 1. Fix rate-limiter `max` from 15 to 10 in `src/app.ts`.
      Line 25: `max: 15` → `max: 10`.
      Files: `src/app.ts`
      Verify: `npx tsc --noEmit` — zero errors.

- [ ] 2. Fix `authenticate` middleware to return 403 (not 401) for inactive accounts.
      In `src/middleware/authenticate.ts`, line 11: change `throw new AppError('Account is inactive or not found', 401)` to `throw new AppError('Account is inactive or not found', 403)`. Keep the 401 for a missing/invalid token (the check on line 8 stays as-is; only the user-found-but-inactive branch changes).
      Files: `src/middleware/authenticate.ts`
      Verify: `npx tsc --noEmit` — zero errors.

- [ ] 3. Add reusable component schemas to `src/config/swagger.ts`.
      Add a `schemas` key under `components` with these nine schemas. All properties should use `type` and `example` where helpful. Definitions:

      **UserResponse**
      ```
      type: object
      properties:
        id: { type: string, format: uuid }
        fullName: { type: string }
        email: { type: string, format: email }
        phoneNumber: { type: string, nullable: true }
        role: { type: string, enum: [PATIENT, DENTIST, CLINIC, ADMIN] }
        accountStatus: { type: string, enum: [ACTIVE, SUSPENDED, DEACTIVATED] }
        createdAt: { type: string, format: date-time }
      ```

      **ClinicResponse**
      ```
      type: object
      properties:
        id: { type: string, format: uuid }
        name: { type: string }
        description: { type: string, nullable: true }
        address: { type: string }
        district: { type: string }
        sector: { type: string, nullable: true }
        phoneNumber: { type: string, nullable: true }
        email: { type: string, nullable: true }
        verificationStatus: { type: string, enum: [PENDING, VERIFIED, REJECTED] }
        ownerId: { type: string, format: uuid }
        createdAt: { type: string, format: date-time }
        updatedAt: { type: string, format: date-time }
      ```

      **DentistResponse**
      ```
      type: object
      properties:
        id: { type: string, format: uuid }
        userId: { type: string, format: uuid }
        clinicId: { type: string, format: uuid, nullable: true }
        licenseNumber: { type: string }
        specialization: { type: string }
        professionalBiography: { type: string, nullable: true }
        verificationStatus: { type: string, enum: [PENDING, VERIFIED, REJECTED] }
        createdAt: { type: string, format: date-time }
        updatedAt: { type: string, format: date-time }
      ```

      **TreatmentResponse**
      ```
      type: object
      properties:
        id: { type: string, format: uuid }
        name: { type: string }
        slug: { type: string }
        description: { type: string }
        purpose: { type: string, nullable: true }
        benefits: { type: string, nullable: true }
        limitations: { type: string, nullable: true }
        toothPreservationPotential: { type: boolean }
        published: { type: boolean }
        createdAt: { type: string, format: date-time }
        updatedAt: { type: string, format: date-time }
      ```

      **ClinicServiceResponse**
      ```
      type: object
      properties:
        id: { type: string, format: uuid }
        clinicId: { type: string, format: uuid }
        treatmentId: { type: string, format: uuid }
        estimatedPriceRwf: { type: integer, description: 'Estimated price in RWF. Prices are estimates and may change after professional examination.' }
        availability: { type: boolean }
        createdAt: { type: string, format: date-time }
        updatedAt: { type: string, format: date-time }
      ```

      **SecondOpinionRequestResponse**
      ```
      type: object
      properties:
        id: { type: string, format: uuid }
        patientId: { type: string, format: uuid }
        dentistId: { type: string, format: uuid }
        description: { type: string }
        previousRecommendation: { type: string }
        attachmentUrl: { type: string, nullable: true }
        status: { type: string, enum: [PENDING, IN_REVIEW, RESPONDED, CLOSED] }
        dentistResponse: { type: string, nullable: true }
        createdAt: { type: string, format: date-time }
        updatedAt: { type: string, format: date-time }
      ```

      **EducationResourceResponse**
      ```
      type: object
      properties:
        id: { type: string, format: uuid }
        title: { type: string }
        content: { type: string }
        language: { type: string, enum: [ENGLISH, KINYARWANDA] }
        category: { type: string }
        published: { type: boolean }
        authorId: { type: string, format: uuid }
        createdAt: { type: string, format: date-time }
        updatedAt: { type: string, format: date-time }
      ```

      **ErrorResponse**
      ```
      type: object
      properties:
        success: { type: boolean, example: false }
        error: { type: string, example: 'Error message' }
      required: [success, error]
      ```

      **PaginatedMeta**
      ```
      type: object
      properties:
        total: { type: integer }
        page: { type: integer }
        limit: { type: integer }
        totalPages: { type: integer }
      required: [total, page, limit, totalPages]
      ```

      Files: `src/config/swagger.ts`
      Verify: `npx tsc --noEmit` — zero errors.

- [ ] 4. Expand Swagger JSDoc in `src/modules/auth/auth.routes.ts`.
      Every route already has basic annotations. Add or complete the following for each route:

      **POST /api/v1/auth/register** — already has `requestBody` and responses. Add `500` response referencing `ErrorResponse`. Confirm `400` is present.

      **POST /api/v1/auth/login** — already has `requestBody` and responses. Add `500` response.

      **GET /api/v1/auth/me** — Add `responses` entries for `200` (schema: `$ref: '#/components/schemas/UserResponse'`), `401`, `500`.

      **PATCH /api/v1/auth/me** — Add `requestBody` with schema (properties: `fullName: string`, `phoneNumber: string`). Add responses `200` (UserResponse), `400`, `401`, `500`.

      Files: `src/modules/auth/auth.routes.ts`
      Verify: `npx tsc --noEmit` — zero errors.

- [ ] 5. Expand Swagger JSDoc in `src/modules/clinics/clinics.routes.ts`.
      **GET /api/v1/clinics** — existing. Add `200` response with schema (`items: $ref ClinicResponse`), `500`.
      **GET /api/v1/clinics/:id** — Add `200` response (ClinicResponse), `404` (ErrorResponse), `500`.
      **POST /api/v1/clinics** — Add `requestBody` with schema using `createClinicSchema` fields (name, description, address, district, sector, phoneNumber, email — all optional except name, address, district). Add responses `201` (ClinicResponse), `400`, `401`, `403`, `409`, `500`.
      **PATCH /api/v1/clinics/:id** — Add `parameters` for `id` path param. Add `requestBody` with partial clinic schema fields. Add responses `200` (ClinicResponse), `400`, `401`, `403`, `404`, `500`.
      **DELETE /api/v1/clinics/:id** — Add `parameters` for `id`. Add responses `200`, `401`, `403`, `404`, `500`.

      Files: `src/modules/clinics/clinics.routes.ts`
      Verify: `npx tsc --noEmit` — zero errors.

- [ ] 6. Expand Swagger JSDoc in `src/modules/dentists/dentists.routes.ts`.
      **GET /api/v1/dentists** — Add `200` response (array of DentistResponse), `500`.
      **GET /api/v1/dentists/:id** — Add `200` (DentistResponse), `404` (ErrorResponse), `500`.
      **POST /api/v1/dentists** — Add `requestBody` with schema (clinicId uuid optional, licenseNumber string, specialization string, professionalBiography string optional). Add responses `201` (DentistResponse), `400`, `401`, `403`, `409`, `500`.
      **PATCH /api/v1/dentists/:id** — Add `parameters` for `id`. Add `requestBody` with partial dentist fields. Add responses `200` (DentistResponse), `400`, `401`, `403`, `404`, `500`.
      **DELETE /api/v1/dentists/:id** — Add `parameters` for `id`. Add responses `200`, `401`, `403`, `404`, `500`.

      Files: `src/modules/dentists/dentists.routes.ts`
      Verify: `npx tsc --noEmit` — zero errors.

- [ ] 7. Expand Swagger JSDoc in `src/modules/treatments/treatments.routes.ts`.
      **GET /api/v1/treatments** — Add `200` response (array of TreatmentResponse), `500`.
      **GET /api/v1/treatments/:id** — Add `parameters` for `id`. Add `200` (TreatmentResponse), `404`, `500`.
      **POST /api/v1/treatments** — Add `requestBody` with schema (name, description required; purpose, benefits, limitations, toothPreservationPotential optional). Add responses `201` (TreatmentResponse), `400`, `401`, `403`, `500`.
      **PATCH /api/v1/treatments/:id** — Add `parameters` for `id`. Add `requestBody` with partial treatment fields plus `published: boolean`. Add responses `200` (TreatmentResponse), `400`, `401`, `403`, `404`, `500`.
      **DELETE /api/v1/treatments/:id** — Add `parameters` for `id`. Add responses `200`, `401`, `403`, `404`, `500`.

      Files: `src/modules/treatments/treatments.routes.ts`
      Verify: `npx tsc --noEmit` — zero errors.

- [ ] 8. Expand Swagger JSDoc in `src/modules/clinic-services/clinic-services.routes.ts`.
      **GET /api/v1/clinic-services** — Add `200` response (array of ClinicServiceResponse + meta.priceDisclaimer note), `500`.
      **GET /api/v1/clinic-services/:id** — Add `parameters` for `id`. Add `200` (ClinicServiceResponse), `404`, `500`.
      **POST /api/v1/clinic-services** — Add `requestBody` with schema (clinicId uuid, treatmentId uuid, estimatedPriceRwf integer, availability boolean optional). Add responses `201` (ClinicServiceResponse), `400`, `401`, `403`, `409`, `500`.
      **PATCH /api/v1/clinic-services/:id** — Add `parameters` for `id`. Add `requestBody` with partial fields (estimatedPriceRwf, availability). Add responses `200` (ClinicServiceResponse), `400`, `401`, `403`, `404`, `500`.
      **DELETE /api/v1/clinic-services/:id** — Add `parameters` for `id`. Add responses `200`, `401`, `403`, `404`, `500`.

      Files: `src/modules/clinic-services/clinic-services.routes.ts`
      Verify: `npx tsc --noEmit` — zero errors.

- [ ] 9. Expand Swagger JSDoc in `src/modules/second-opinions/second-opinions.routes.ts`.
      **POST /api/v1/second-opinions** — Add `requestBody` with schema (dentistId uuid, description string min 20, previousRecommendation string min 10, attachmentUrl url optional). Add responses `201` (SecondOpinionRequestResponse), `400`, `401`, `403`, `500`.
      **GET /api/v1/second-opinions/my-requests** — Add `200` (array of SecondOpinionRequestResponse), `401`, `403`, `500`.
      **GET /api/v1/second-opinions/:id** — Add `parameters` for `id`. Add `200` (SecondOpinionRequestResponse), `401`, `403`, `404`, `500`.
      **PATCH /api/v1/second-opinions/:id/status** — Add `parameters` for `id`. Add `requestBody` with schema (status enum: IN_REVIEW, RESPONDED, CLOSED). Add responses `200` (SecondOpinionRequestResponse), `400`, `401`, `403`, `404`, `500`.
      **POST /api/v1/second-opinions/:id/response** — Add `parameters` for `id`. Add `requestBody` with schema (dentistResponse string min 20). Add responses `200` (SecondOpinionRequestResponse), `400`, `401`, `403`, `404`, `500`.

      Files: `src/modules/second-opinions/second-opinions.routes.ts`
      Verify: `npx tsc --noEmit` — zero errors.

- [ ] 10. Expand Swagger JSDoc in `src/modules/education-resources/education-resources.routes.ts`.
       **GET /api/v1/education-resources** — Add `200` response (array of EducationResourceResponse), `500`.
       **GET /api/v1/education-resources/:id** — Add `parameters` for `id`. Add `200` (EducationResourceResponse), `404`, `500`.
       **POST /api/v1/education-resources** — Add `requestBody` with schema (title, content, language enum ENGLISH|KINYARWANDA, category). Add responses `201` (EducationResourceResponse), `400`, `401`, `403`, `500`.
       **PATCH /api/v1/education-resources/:id** — Add `parameters` for `id`. Add `requestBody` with partial resource fields plus `published: boolean`. Add responses `200` (EducationResourceResponse), `400`, `401`, `403`, `404`, `500`.
       **DELETE /api/v1/education-resources/:id** — Add `parameters` for `id`. Add responses `200`, `401`, `403`, `404`, `500`.

       Files: `src/modules/education-resources/education-resources.routes.ts`
       Verify: `npx tsc --noEmit` — zero errors.

- [ ] 11. Expand Swagger JSDoc in `src/modules/admin/admin.routes.ts`.
       All routes already have `security: bearerAuth`. Add or complete:
       **GET /api/v1/admin/dashboard** — Add `200` response with inline schema describing the stats shape (usersByRole array, clinicsByStatus array, dentistsByStatus array, requestsByStatus array, resourceCount integer). Add `401`, `403`, `500`.
       **GET /api/v1/admin/users** — Add `200` response with schema (`data: array of UserResponse`, `meta: $ref PaginatedMeta`). Add `401`, `403`, `500`.
       **PATCH /api/v1/admin/users/:id/status** — Add `parameters` for `id`. Add `requestBody` with schema (accountStatus enum: ACTIVE, SUSPENDED, DEACTIVATED). Add responses `200` (UserResponse), `400`, `401`, `403`, `404`, `500`.
       **PATCH /api/v1/admin/clinics/:id/verify** — Add `parameters` for `id`. Add `requestBody` with schema (verificationStatus enum: PENDING, VERIFIED, REJECTED). Add responses `200` (ClinicResponse), `400`, `401`, `403`, `404`, `500`.
       **PATCH /api/v1/admin/dentists/:id/verify** — Add `parameters` for `id`. Add `requestBody` with schema (verificationStatus enum: PENDING, VERIFIED, REJECTED). Add responses `200` (DentistResponse), `400`, `401`, `403`, `404`, `500`.

       Files: `src/modules/admin/admin.routes.ts`
       Verify: `npx tsc --noEmit` — zero errors.

- [ ] 12. Create `README.md` at the project root.
       The README must contain these sections in order:

       ### SaveMyTeeth Rwanda — Backend API

       **Description** (1–2 paragraphs): Dental care information platform for Rwanda. REST API serving patient, dentist, clinic, and admin consumers. Built with Node.js/Express, TypeScript, Prisma ORM, and PostgreSQL.

       **Tech Stack**
       Table or list: Node.js + Express 5, TypeScript 5, Prisma 6, PostgreSQL, JWT (jsonwebtoken), Zod validation, Helmet, CORS, express-rate-limit, Swagger (swagger-jsdoc + swagger-ui-express), Jest + Supertest.

       **Prerequisites**
       Node.js ≥ 18, npm, PostgreSQL running, `.env` configured from `.env.example`.

       **Getting Started**
       1. `npm install`
       2. Copy `.env.example` to `.env` and fill in `DATABASE_URL`, `JWT_SECRET`, etc.
       3. `npx prisma generate`
       4. `npx prisma migrate dev --name init` (first run only)
       5. `npm run dev`

       **Environment Variables**
       Table with columns Name / Required / Default / Description covering: `NODE_ENV`, `PORT`, `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `BCRYPT_ROUNDS`, `CORS_ORIGIN`.

       **API Overview**
       Base URL: `http://localhost:5000/api/v1`
       Swagger UI: `http://localhost:5000/api/docs`
       Table of route groups: Auth, Clinics, Dentists, Treatments, ClinicServices, SecondOpinions, EducationResources, Admin — with base path and brief description.

       **Authentication**
       Explain Bearer token flow: register → login → receive JWT → pass as `Authorization: Bearer <token>`. Note account must be ACTIVE.

       **User Roles**
       Table: PATIENT, DENTIST, CLINIC, ADMIN — one-line description of each.

       **Rate Limiting**
       Auth routes (`/api/v1/auth/register`, `/api/v1/auth/login`): 10 requests per 15 minutes per IP.

       **Project Structure**
       ASCII tree showing: `src/config/`, `src/middleware/`, `src/modules/<module>/{*.controller.ts,*.service.ts,*.routes.ts,*.schema.ts}`, `src/utils/`, `prisma/schema.prisma`.

       **Scripts**
       Table: `npm run dev`, `npm run build`, `npm start`, `npm test`, `npm run prisma:generate`, `npm run prisma:migrate`.

       **Running Tests**
       `npm test` — runs Jest with `--runInBand --forceExit`. Note: requires a running test database; set `DATABASE_URL` to a test DB.

       **Security Notes**
       Bullet list: helmet headers, CORS origin restriction, Zod input validation on all mutations, Prisma parameterized queries only, bcrypt password hashing (configurable rounds), JWT with expiry, rate limiting on auth, inactive account rejection (403) in authenticate middleware.

       Files: `README.md`
       Verify: `Test-Path d:\Code\save-my-teeth-backend\README.md` returns True; `npx tsc --noEmit` — zero errors.

- [ ] 13. Final verification and commit.
       Run `npx tsc --noEmit` in `d:\Code\save-my-teeth-backend` — must produce zero errors.
       Confirm `README.md` exists.
       Confirm `/api/docs` route is in `src/app.ts` (it already is on line 29).
       Confirm rate-limit `max` is 10 in `src/app.ts` (changed in step 1).
       Stage all changed and new files, then commit:
       ```
       git add src/app.ts src/middleware/authenticate.ts src/config/swagger.ts \
         src/modules/auth/auth.routes.ts src/modules/clinics/clinics.routes.ts \
         src/modules/dentists/dentists.routes.ts src/modules/treatments/treatments.routes.ts \
         src/modules/clinic-services/clinic-services.routes.ts \
         src/modules/second-opinions/second-opinions.routes.ts \
         src/modules/education-resources/education-resources.routes.ts \
         src/modules/admin/admin.routes.ts README.md
       git commit -m "feat: security hardening, complete swagger docs, and README"
       ```
       Verify: `git log --oneline -1` shows the commit message.

---

## Dependency Order

Steps 1 and 2 are independent of each other and of steps 3–12; do them first to close security issues. Step 3 must precede steps 4–11 because the `$ref` schema names must exist before the JSDoc blocks reference them. Steps 4–11 are independent of each other (run in any order after step 3). Step 12 (README) is independent of all other steps. Step 13 must be last.
