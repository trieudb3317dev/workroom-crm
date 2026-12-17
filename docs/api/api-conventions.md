# API Conventions

- Base path: `/api/v1`
- JSON request and response bodies.
- DTO validation with whitelist and forbidNonWhitelisted.
- Swagger at `/docs`.
- Health endpoint: `GET /api/v1/health`.
- Errors should use consistent HTTP status codes and safe messages.
- Future pagination contract: `data`, `page`, `pageSize`, `total`.
