# AI Assistant and Audit API

All routes are versioned under `/api/v1` and require a valid bearer access token.

## `POST /ai/assistant`

Request:

```json
{ "question": "Summarize the open tasks and projects needing attention." }
```

The question must be a string between 3 and 2000 characters. The response contains `answer`, `model`, `readOnly` and organization-scoped context counts. The assistant is read-only; it cannot run SQL or mutate CRM records. If `OPENAI_API_KEY` is not configured, the API returns `503 Service Unavailable`.

## `GET /audit-logs?limit=50`

Returns the current organization's most recent audit events. `limit` is clamped to 1–100. Access is restricted to organization owners and admins. Generic resource create, update and archive operations write audit events in the same database transaction as the mutation.
