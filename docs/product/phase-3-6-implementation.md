# Phases 3–6 Implementation Notes

## Phase 3 — Identity & Organization
- Email/password registration and login.
- Password hashing with bcrypt.
- Short-lived JWT access token.
- Refresh token is random, stored as SHA-256 hash, rotated on refresh and delivered in an HttpOnly cookie.
- Organization creation during registration, owner membership, organization list and switching.
- Member listing and invitation record creation.
- Role baseline: owner, admin, manager, member, guest.
- API authorization derives organization scope from the verified JWT, never from request body.

## Phase 4 — CRM & Sales
Resource APIs: contacts, companies, leads, deals, pipelines, sales-activities.

## Phase 5 — Work Management
Resource APIs: projects, tasks, milestones.

## Phase 6 — Collaboration
Resource APIs: comments, messages, notifications, activity-events.

## Generic resource contract
- `GET /api/v1/work/:resource`
- `POST /api/v1/work/:resource`
- `GET /api/v1/work/:resource/:id`
- `PATCH /api/v1/work/:resource/:id`
- `DELETE /api/v1/work/:resource/:id` (soft archive)

Payload fields:
`title`, `description`, `status`, `parentId`, `assigneeId`, `dueAt`, `attributes`.

The resource name is allowlisted server-side; SQL table identifiers are never accepted directly from user input. Every list/read/update/archive operation filters by the organization ID from the authenticated token.

## Important release limitations
- Invitation records are created and return a development token; email delivery and invitation acceptance UI remain to be connected.
- Role checks are a first RBAC baseline, not a fully configurable permission matrix.
- The generic resource API provides a foundation; dedicated domain validation, custom pipelines, deal-stage transitions, task dependency rules and realtime collaboration are subsequent hardening work.
- No production deployment secrets are included.
