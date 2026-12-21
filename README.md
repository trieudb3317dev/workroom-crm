# CRM Workroom

AI-powered agency operating system — monorepo foundation.

## Technology

- pnpm workspaces + Turborepo
- Next.js App Router + React + TypeScript
- Tailwind CSS v4 foundation + Workroom semantic component styling
- NestJS REST API
- PostgreSQL + TypeORM migrations
- Redis
- Docker Compose
- Zod environment validation
- Swagger/OpenAPI
- Jest (API) and Vitest (web/shared packages)

## Requirements

- Windows 10/11
- Node.js 22 LTS or newer
- pnpm 10+
- Docker Desktop (recommended for PostgreSQL and Redis)

Check versions in PowerShell:

```powershell
node --version
corepack pnpm --version
docker --version
```

If PowerShell blocks `pnpm.ps1`, use `corepack pnpm` commands as shown below, or run commands from Git Bash.

## 1. Install

```powershell
corepack enable
corepack pnpm install
Copy-Item .env.example .env
```

If `corepack enable` fails with an access-denied error, open PowerShell as Administrator once, or use `corepack pnpm` without enabling shims.

## 2. Start infrastructure

```powershell
docker compose up -d postgres redis
docker compose ps
```

PostgreSQL: `localhost:5432`  
Redis: `localhost:6379`

## 3. Run database migrations

```powershell
corepack pnpm db:migrate
```

The initial migration creates a small `system_metadata` table as a migration-pipeline smoke test. Business tables will be introduced with their respective feature phases.

## 4. Start applications

Run web and API together:

```powershell
corepack pnpm dev
```

Or separately:

```powershell
corepack pnpm dev:web
corepack pnpm dev:api
```

- Web: http://localhost:3000
- API: http://localhost:4000/api/v1
- Swagger: http://localhost:4000/docs
- Health: http://localhost:4000/api/v1/health

## 5. Verify

```powershell
corepack pnpm typecheck
corepack pnpm test
corepack pnpm build
```

## Workspace layout

```text
apps/
  api/       NestJS REST API
  web/       Next.js frontend
  worker/    Background worker entry point
packages/
  api-client/
  config/
  shared-types/
  ui/
  validation/
infrastructure/
  docker/
docs/
  product/
  design/
  architecture/
  api/
  ai/
```

## Environment variables

Copy `.env.example` to `.env`. Do not commit `.env` or production secrets.

The API validates its required configuration at startup. Database SSL is disabled for local Docker development. Configure TLS explicitly for production; do not disable certificate verification in production.

## Database migrations

Generate a migration after changing TypeORM entities:

```powershell
corepack pnpm --filter @workroom/api migration:generate -- src/database/migrations/DescribeChange
```

Run and revert:

```powershell
corepack pnpm db:migrate
corepack pnpm db:revert
```

Never use TypeORM `synchronize: true` outside disposable experiments. This repository keeps schema changes migration-driven.

## Development conventions

- TypeScript strict mode.
- 2-space indentation, single quotes, semicolons, no trailing commas.
- API routes are versioned under `/api/v1`.
- Modules own their controllers, services and persistence.
- Tenant-aware feature modules must scope every read/write by authorized organization context.
- Do not trust organization IDs supplied by the browser. Resolve them from authenticated membership context.
- AI tools must call application services and enforce the same authorization rules as human users.

## Implementation status — Phases 1–7

See [`docs/product/phase-1-7-implementation-status.md`](docs/product/phase-1-7-implementation-status.md) for the delivered scope, migration instructions and known limitations. The AI assistant requires `OPENAI_API_KEY`; it is read-only and is disabled until a provider key is configured.

## Phases 2–6 scope

This phase establishes the runnable monorepo, application shell, API bootstrap, infrastructure, migration pipeline, validation, health checks, Swagger, logging and tests.

Phase 2 establishes the foundation. Phases 3–6 add identity and organization membership, baseline RBAC, tenant-scoped CRM and sales resources, project/task/milestone resources, collaboration resources and audit history. The dashboard now derives its KPI and task/activity panels from the authenticated resource APIs; it no longer presents the old hardcoded sample metrics as live business data. A generic authenticated resource browser is available at `/workspace/:resource`.

## Troubleshooting on Windows

### `npm.ps1 cannot be loaded`

Use:

```powershell
corepack pnpm install
corepack pnpm dev
```

Or use Git Bash.

### Docker ports already in use

Check:

```powershell
Get-NetTCPConnection -LocalPort 5432 -ErrorAction SilentlyContinue
Get-NetTCPConnection -LocalPort 6379 -ErrorAction SilentlyContinue
```

Change `DATABASE_PORT` or `REDIS_PORT` in `.env` if needed.

### API cannot connect to PostgreSQL

Ensure Docker containers are healthy:

```powershell
docker compose ps
docker compose logs postgres
```

When the API runs on the host, use `DATABASE_HOST=localhost`. When later running the API inside Docker Compose, use the service hostname `postgres`.

### Clean reinstall

```powershell
Remove-Item -Recurse -Force node_modules -ErrorAction SilentlyContinue
corepack pnpm install
```

Do not delete database volumes unless you intentionally want to erase local data:

```powershell
docker compose down -v
```

## License

Proprietary project. Add the applicable license and ownership details before external distribution.


## Phase 3–6 API quick start

After applying migrations, register an account:

```powershell
$body = @{
  email = "owner@example.com"
  password = "ChangeThisPassword123"
  fullName = "Alex Morgan"
  organizationName = "Northstar Agency"
} | ConvertTo-Json

Invoke-RestMethod -Method Post -Uri "http://localhost:4000/api/v1/auth/register" -ContentType "application/json" -Body $body -SessionVariable workroomSession
```

The refresh token is set as an HttpOnly cookie. The response includes an access token. Use it as a bearer token for protected endpoints:

```powershell
$token = "<accessToken from response>"
$headers = @{ Authorization = "Bearer $token" }

Invoke-RestMethod -Uri "http://localhost:4000/api/v1/auth/organizations" -Headers $headers
```

Create a contact:

```powershell
$contact = @{ title = "Jordan Lee"; description = "jordan@example.com"; attributes = @{ company = "Bright Labs"; phone = "+1 555 0100" } } | ConvertTo-Json -Depth 5
Invoke-RestMethod -Method Post -Uri "http://localhost:4000/api/v1/work/contacts" -Headers $headers -ContentType "application/json" -Body $contact
```

Create a project and task:

```powershell
$project = @{ title = "Website redesign"; status = "active" } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri "http://localhost:4000/api/v1/work/projects" -Headers $headers -ContentType "application/json" -Body $project

$task = @{ title = "Prepare discovery workshop"; status = "todo"; dueAt = "2026-12-22T09:00:00Z" } | ConvertTo-Json
Invoke-RestMethod -Method Post -Uri "http://localhost:4000/api/v1/work/tasks" -Headers $headers -ContentType "application/json" -Body $task
```

Available resource slugs:
`contacts`, `companies`, `leads`, `deals`, `pipelines`, `sales-activities`, `projects`, `tasks`, `milestones`, `comments`, `messages`, `notifications`, `activity-events`, `teams`, `documents`, `support-tickets`, `automations`, `integrations`.

AI assistant: `POST /api/v1/ai/assistant` with `{ "question": "..." }` (configure `AI_API_KEY`; Groq free tier is the recommended demo provider). Audit history: `GET /api/v1/audit-logs`.

Authentication endpoints:
- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/refresh` (refresh cookie)
- `POST /auth/logout`
- `GET /auth/organizations`
- `POST /auth/switch-organization`

Organization endpoints:
- `GET /organizations/:organizationId/members`
- `POST /organizations/:organizationId/invitations`
- `POST /organizations/invitations/accept` (authenticated; invitation email must match)

See `docs/product/phase-3-6-implementation.md` for boundaries and remaining production hardening.


## Deployment readiness

See [`docs/deployment/finalization-guide.md`](docs/deployment/finalization-guide.md) for Redis configuration, entity registry, free AI provider setup, local verification and production hardening checklist. Entity metadata is in place; repository conversion for legacy parameterized SQL service methods remains follow-up work.


## ORM repository migration and API error diagnostics

The API feature modules use injected TypeORM repositories (`@InjectRepository`) and
TypeORM QueryBuilder. Direct `DataSource.query()` / `EntityManager.query()` calls have
been removed from Auth, Organizations, Work, Audit, AI and Health feature services.
Database migrations remain SQL-based by design because migrations define the schema.

The API now installs a global `ApiExceptionFilter`. It returns a consistent HTTP error
payload and logs exception name, message, stack, HTTP status, method and path. The
custom logger serializes `Error` objects without losing their non-enumerable `message`
and `stack` properties.

After updating the source:

```powershell
pnpm --filter @workroom/validation build
pnpm --filter @workroom/api typecheck
pnpm --filter @workroom/api build
pnpm --filter @workroom/web typecheck
pnpm dev
```

Verify health and API behavior:

```powershell
Invoke-RestMethod http://localhost:4000/api/v1/health
Invoke-RestMethod http://localhost:4000/docs
```

For a successful login, expect HTTP 201 and an `accessToken` plus user/organization
payload. The refresh token is intentionally stored in an HttpOnly cookie and is not
returned in JSON. For failed requests, inspect the API terminal's
`ApiExceptionFilter` log entry; it includes the underlying exception and stack trace.
