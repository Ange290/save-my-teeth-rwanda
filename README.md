# SaveMyTeeth Rwanda — Backend API

SaveMyTeeth Rwanda is a REST API platform that connects patients with dental clinics and dentists across Rwanda. It enables patients to discover verified clinics and dentists, understand available treatments and their estimated costs, submit second-opinion requests, and access dental education resources in English and Kinyarwanda.

The platform addresses the gap between patients seeking reliable dental information and the qualified professionals who can provide it. It is an information and guidance system — not a diagnostic tool — and all treatment decisions must be made by licensed dental professionals.

---

## Technology Stack

| Technology | Version | Purpose |
|---|---|---|
| Node.js | ≥ 18 | Runtime |
| Express.js | 5.x | HTTP framework |
| TypeScript | 5.x | Static typing |
| Prisma ORM | 6.x | Database access layer |
| PostgreSQL | ≥ 14 | Relational database |
| jsonwebtoken | — | JWT authentication |
| bcrypt | — | Password hashing |
| Zod | — | Input validation |
| Helmet | — | HTTP security headers |
| CORS | — | Cross-origin resource sharing |
| express-rate-limit | — | Rate limiting |
| swagger-jsdoc + swagger-ui-express | — | OpenAPI documentation |
| Jest + Supertest | — | Testing |

---

## Prerequisites

- Node.js 18 or higher
- npm
- PostgreSQL 14 or higher (running locally or remotely)
- A `.env` file configured from `.env.example`

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Copy the example environment file and fill in your values
cp .env.example .env

# 3. Generate the Prisma client
npx prisma generate

# 4. Run migrations (first run only — requires a live database)
npx prisma migrate dev --name init

# 5. Start the development server
npm run dev
```

---

## Environment Variables

| Name | Required | Default | Description |
|---|---|---|---|
| `NODE_ENV` | No | `development` | Runtime environment (`development`, `production`, `test`) |
| `PORT` | No | `5000` | Port the server listens on |
| `DATABASE_URL` | **Yes** | — | PostgreSQL connection string, e.g. `postgresql://user:pass@localhost:5432/save_my_teeth_dev` |
| `JWT_SECRET` | **Yes** | — | Secret key for signing JWTs. Use a long random string in production. |
| `JWT_EXPIRES_IN` | No | `7d` | JWT expiry duration (e.g. `7d`, `24h`) |
| `BCRYPT_ROUNDS` | No | `12` | bcrypt hashing cost factor |
| `CORS_ORIGIN` | No | `http://localhost:3000` | Allowed origin for CORS requests |

---

## API Overview

**Base URL:** `http://localhost:5000/api/v1`

**Swagger UI:** `http://localhost:5000/api/docs`

| Module | Base Path | Description |
|---|---|---|
| Auth | `/api/v1/auth` | Register, login, profile management |
| Clinics | `/api/v1/clinics` | Clinic discovery and management |
| Dentists | `/api/v1/dentists` | Dentist profile discovery and management |
| Treatments | `/api/v1/treatments` | Dental treatment catalog |
| Clinic Services | `/api/v1/clinic-services` | Services and estimated prices offered by clinics |
| Second Opinions | `/api/v1/second-opinions` | Patient second-opinion requests to dentists |
| Education Resources | `/api/v1/education-resources` | Dental education articles |
| Admin | `/api/v1/admin` | Platform administration (admin only) |

---

## Authentication

The API uses JWT Bearer token authentication.

1. Register a new account: `POST /api/v1/auth/register`
2. Login: `POST /api/v1/auth/login` — returns a JWT token
3. Pass the token in every authenticated request: `Authorization: Bearer <token>`

The token expires according to `JWT_EXPIRES_IN`. The account must have `accountStatus: ACTIVE` to authenticate; inactive accounts receive a `403` response.

---

## User Roles

| Role | Description |
|---|---|
| `PATIENT` | Can browse clinics/dentists/treatments, submit second-opinion requests, and read education resources |
| `DENTIST` | Can create/manage their dentist profile and respond to second-opinion requests assigned to them |
| `CLINIC` | Can create/manage their clinic profile and the services it offers |
| `ADMIN` | Full access: manages users, verifies clinics and dentists, manages treatments and education resources, views dashboard statistics |

---

## Available Endpoints

### Auth

| Method | Path | Auth | Role | Description |
|---|---|---|---|---|
| POST | `/auth/register` | No | — | Register a new user |
| POST | `/auth/login` | No | — | Login and receive a JWT |
| GET | `/auth/me` | Yes | Any | Get current user profile |
| PATCH | `/auth/me` | Yes | Any | Update current user profile |

### Clinics

| Method | Path | Auth | Role | Description |
|---|---|---|---|---|
| GET | `/clinics` | No | — | List all verified clinics |
| GET | `/clinics/:id` | No | — | Get a verified clinic by ID |
| POST | `/clinics` | Yes | CLINIC | Create a clinic |
| PATCH | `/clinics/:id` | Yes | CLINIC, ADMIN | Update a clinic |
| DELETE | `/clinics/:id` | Yes | ADMIN | Delete a clinic |

### Dentists

| Method | Path | Auth | Role | Description |
|---|---|---|---|---|
| GET | `/dentists` | No | — | List all verified dentists |
| GET | `/dentists/:id` | No | — | Get a verified dentist by ID |
| POST | `/dentists` | Yes | DENTIST | Create a dentist profile |
| PATCH | `/dentists/:id` | Yes | DENTIST, ADMIN | Update a dentist profile |
| DELETE | `/dentists/:id` | Yes | ADMIN | Delete a dentist profile |

### Treatments

| Method | Path | Auth | Role | Description |
|---|---|---|---|---|
| GET | `/treatments` | No | — | List all published treatments |
| GET | `/treatments/:id` | No | — | Get a treatment by ID or slug |
| POST | `/treatments` | Yes | ADMIN | Create a treatment |
| PATCH | `/treatments/:id` | Yes | ADMIN | Update a treatment |
| DELETE | `/treatments/:id` | Yes | ADMIN | Delete a treatment |

### Clinic Services

| Method | Path | Auth | Role | Description |
|---|---|---|---|---|
| GET | `/clinic-services` | No | — | List services from verified clinics |
| GET | `/clinic-services/:id` | No | — | Get a clinic service by ID |
| POST | `/clinic-services` | Yes | CLINIC | Add a service to your clinic |
| PATCH | `/clinic-services/:id` | Yes | CLINIC, ADMIN | Update a clinic service |
| DELETE | `/clinic-services/:id` | Yes | CLINIC, ADMIN | Delete a clinic service |

### Second Opinions

| Method | Path | Auth | Role | Description |
|---|---|---|---|---|
| POST | `/second-opinions` | Yes | PATIENT | Submit a second-opinion request |
| GET | `/second-opinions/my-requests` | Yes | PATIENT | List your own requests |
| GET | `/second-opinions/:id` | Yes | PATIENT, DENTIST, ADMIN | Get a request by ID |
| PATCH | `/second-opinions/:id/status` | Yes | DENTIST, ADMIN | Update request status |
| POST | `/second-opinions/:id/response` | Yes | DENTIST | Submit a dentist response |

### Education Resources

| Method | Path | Auth | Role | Description |
|---|---|---|---|---|
| GET | `/education-resources` | No | — | List published education resources |
| GET | `/education-resources/:id` | No | — | Get a resource by ID |
| POST | `/education-resources` | Yes | ADMIN | Create an education resource |
| PATCH | `/education-resources/:id` | Yes | ADMIN | Update an education resource |
| DELETE | `/education-resources/:id` | Yes | ADMIN | Delete an education resource |

### Admin

| Method | Path | Auth | Role | Description |
|---|---|---|---|---|
| GET | `/admin/dashboard` | Yes | ADMIN | Platform statistics |
| GET | `/admin/users` | Yes | ADMIN | List all users (paginated) |
| PATCH | `/admin/users/:id/status` | Yes | ADMIN | Change a user's account status |
| PATCH | `/admin/clinics/:id/verify` | Yes | ADMIN | Verify or reject a clinic |
| PATCH | `/admin/dentists/:id/verify` | Yes | ADMIN | Verify or reject a dentist |

---

## Database Schema

The database has eight main tables:

- **User** — all accounts (patients, dentists, clinic owners, admins). Stores hashed passwords and account status.
- **Clinic** — dental clinic profiles, linked to a User owner. Includes district, contact info, and verification status.
- **Dentist** — dentist profiles, linked to a User. Optionally linked to a Clinic. Includes license number, specialization, and verification status.
- **Treatment** — the catalog of dental treatments with educational descriptions. Admin-managed, published flag controls visibility.
- **ClinicService** — links a Clinic to a Treatment with an estimated price (RWF) and availability flag.
- **SecondOpinionRequest** — a patient's request directed at a specific dentist, with status lifecycle (PENDING → IN_REVIEW → RESPONDED → CLOSED).
- **EducationResource** — articles in English or Kinyarwanda, categorized and published by admins.

Relationships: User → Clinic (one-to-one), User → Dentist (one-to-one), Clinic → Dentist (one-to-many), Clinic → ClinicService (one-to-many), Treatment → ClinicService (one-to-many), User(patient) → SecondOpinionRequest (one-to-many), Dentist → SecondOpinionRequest (one-to-many), User(admin) → EducationResource (one-to-many).

---

## Rate Limiting

Authentication routes are rate-limited to protect against brute-force attacks:

- `POST /api/v1/auth/register` — 10 requests per 15 minutes per IP
- `POST /api/v1/auth/login` — 10 requests per 15 minutes per IP

---

## Project Structure

```
src/
├── config/
│   ├── env.ts              # Validated environment variable loader
│   ├── prisma.ts           # Prisma client singleton
│   └── swagger.ts          # OpenAPI spec definition and component schemas
├── middleware/
│   ├── authenticate.ts     # JWT verification and account-status check
│   ├── authorize.ts        # Role-based access control
│   ├── errorHandler.ts     # Centralised error handling and AppError class
│   └── validate.ts         # Zod schema validation middleware
├── modules/
│   ├── admin/
│   │   ├── admin.controller.ts
│   │   ├── admin.service.ts
│   │   └── admin.routes.ts
│   ├── auth/
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   ├── auth.schema.ts
│   │   └── auth.routes.ts
│   ├── clinic-services/
│   │   ├── clinic-services.controller.ts
│   │   ├── clinic-services.service.ts
│   │   ├── clinic-services.schema.ts
│   │   └── clinic-services.routes.ts
│   ├── clinics/
│   │   ├── clinics.controller.ts
│   │   ├── clinics.service.ts
│   │   ├── clinics.schema.ts
│   │   └── clinics.routes.ts
│   ├── dentists/
│   │   ├── dentists.controller.ts
│   │   ├── dentists.service.ts
│   │   ├── dentists.schema.ts
│   │   └── dentists.routes.ts
│   ├── education-resources/
│   │   ├── education-resources.controller.ts
│   │   ├── education-resources.service.ts
│   │   ├── education-resources.schema.ts
│   │   └── education-resources.routes.ts
│   ├── second-opinions/
│   │   ├── second-opinions.controller.ts
│   │   ├── second-opinions.service.ts
│   │   ├── second-opinions.schema.ts
│   │   └── second-opinions.routes.ts
│   └── treatments/
│       ├── treatments.controller.ts
│       ├── treatments.service.ts
│       ├── treatments.schema.ts
│       └── treatments.routes.ts
├── utils/
│   └── jwt.ts              # JWT sign and verify helpers
├── app.ts                  # Express app setup (middleware, routes)
└── server.ts               # HTTP server entry point
prisma/
└── schema.prisma           # Database schema
```

---

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server with hot reload (ts-node-dev) |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run the compiled production build |
| `npm test` | Run Jest tests |
| `npm run prisma:generate` | Regenerate the Prisma client after schema changes |
| `npm run prisma:migrate` | Apply pending migrations to the database |

---

## Running Tests

```bash
npm test
```

Tests run with Jest using `--runInBand --forceExit`. They require a running PostgreSQL database. Set `DATABASE_URL` in `.env` to a dedicated test database to avoid affecting development data.

---

## Security Features

- **HTTP security headers** via Helmet (Content-Security-Policy, X-Frame-Options, etc.)
- **CORS** restricted to `CORS_ORIGIN` environment variable
- **Zod input validation** on every mutating route body before reaching controllers
- **Prisma parameterized queries** exclusively — no raw string interpolation into SQL
- **bcrypt password hashing** with configurable rounds (default: 12)
- **JWT authentication** with configurable expiry
- **Role-based access control** enforced per route via `authorize` middleware
- **Rate limiting** on auth routes: 10 requests per 15 minutes per IP
- **Inactive account rejection** — `authenticate` middleware returns 403 if `accountStatus` is not `ACTIVE`
- **Ownership checks** — clinic service mutations verify the authenticated user owns the referenced clinic; second-opinion status/response mutations verify the dentist is assigned to the request

---

## Important Medical Disclaimer

**SaveMyTeeth Rwanda is an information and guidance platform, not a diagnostic or medical advice tool.** Estimated treatment prices are indicative only and may change following professional examination. All treatment decisions, diagnoses, and clinical recommendations must be made by qualified, licensed dental professionals. The platform facilitates access to information and communication with professionals — it does not replace professional dental care.

---

## Assessment Information

**Institution:** Rwanda Polytechnic – Kigali College  
**Module:** API Development (ITLAD701)  
**Assessment type:** Practical Assessment
