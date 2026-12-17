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

## Phase 2 scope

This phase establishes the runnable monorepo, application shell, API bootstrap, infrastructure, migration pipeline, validation, health checks, Swagger, logging and tests.

Authentication, organization membership, RBAC, CRM, sales, project management and production AI execution are intentionally separate implementation phases. The initial shell uses illustrative UI content, not persisted business records.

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
