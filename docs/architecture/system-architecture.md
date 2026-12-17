# System Architecture

Phase 2 uses a modular monolith:
- Next.js web application
- NestJS versioned REST API
- PostgreSQL with TypeORM migrations
- Redis for cache and future queue infrastructure
- Separate worker application for asynchronous jobs
- Shared contracts, validation and API client packages

Security baseline:
- Never trust tenant identifiers supplied by clients.
- Resolve organization context from authenticated membership.
- Apply authorization in application services, not only UI.
- Keep schema changes migration-driven.
- AI tools must invoke authorized application services.
