# Workroom deployment and finalization

## Redis

Redis is a required API dependency in this configuration. The Nest provider now connects and verifies `PING` during startup, logs connection state, retries transient failures, supports a managed Redis URL, optional username/password and TLS, and closes the client on shutdown. The API intentionally fails startup if Redis cannot be reached: this prevents a deployment from appearing healthy while its required cache is unavailable.

Local Docker Compose starts Redis with AOF persistence. Set `REDIS_PASSWORD` to enable Redis authentication. For a managed Redis service, set `REDIS_URL` to its `redis://` or `rediss://` connection string; use `REDIS_TLS=true` only for host/port configuration requiring TLS. Keep credentials in the deployment secret manager, not in Git.

## Entity layer

`apps/api/src/database/entities/index.ts` defines TypeORM entities for users, organizations, memberships, refresh sessions, invitations, audit logs, and all 18 shared work-resource tables. The Nest feature modules register their relevant entities and both the runtime TypeORM configuration and CLI DataSource load the entity registry. Existing migrations remain the authoritative schema history; do not enable `synchronize` in production.

Important remaining refactor: the current AuthService, WorkService, OrganizationsController, AuditController and AI context reader still contain parameterized SQL statements. The entity metadata is now available, but these service methods have not all been converted to repositories/QueryBuilder in this patch. Keep parameterization and tenant scoping intact until that refactor is completed; never interpolate user input into SQL identifiers. Resource table names in WorkService are selected only from the fixed allowlist.

## Free AI provider

The assistant now defaults to the OpenAI-compatible Groq endpoint. Create a free GroqCloud account and generate an API key, then configure:

```env
AI_API_KEY=your_groq_api_key
AI_BASE_URL=https://api.groq.com/openai/v1
AI_MODEL=openai/gpt-oss-20b
```

The code also accepts `GROQ_API_KEY` or the legacy `OPENAI_API_KEY`. Keep the key server-side only. Free quotas and available model IDs can change; expect rate limits and provide a graceful retry/message in the UI. A free tier is suitable for a portfolio demo, not a guaranteed production SLA. Review provider data handling before sending customer CRM records.

## Local startup (PowerShell)

```powershell
Copy-Item .env.example .env
# Edit .env: use long random JWT_ACCESS_SECRET and unique database/Redis passwords.
corepack pnpm install
docker compose up -d postgres redis
corepack pnpm db:migrate
corepack pnpm build
corepack pnpm dev
```

Verify dependencies:

```powershell
docker compose ps
docker compose logs --tail 100 postgres redis
Invoke-RestMethod http://localhost:4000/api/v1/health
```

If using a managed Redis URL, ensure the API deployment can reach that endpoint and set `REDIS_URL` in its runtime secrets. When running the API in the same Compose network as Postgres, set `DATABASE_HOST=postgres`; from a developer host use `localhost`.

## Before a public demonstration

- Configure HTTPS and secure cookie settings at the web/API boundary.
- Replace all development secrets; do not use the example JWT secret.
- Restrict CORS to the exact deployed web origin.
- Use managed PostgreSQL and Redis with backups, TLS, and private networking.
- Configure email delivery before exposing invitations; current invite response returns the token for local development.
- Add rate limiting to authentication and AI endpoints.
- Confirm tenant isolation, role permissions, backup/restore and migration rollback.
- Add provider quota handling and a visible “AI unavailable / quota exceeded” state.
- Do not send confidential customer information to a free-tier model without appropriate consent and review.
