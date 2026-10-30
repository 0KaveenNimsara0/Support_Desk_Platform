# Backend layer responsibilities

Request flow: routes -> services -> repositories -> SQLAlchemy models/database.
Services return response schemas, using mappers for relationship flattening or grouping.

- `routes/`: HTTP inputs, dependency injection, response/status declarations and cookies. No queries, provider calls or response mapping.
- `services/`: use cases, reference validation, ownership rules, orchestration and transaction boundaries. Public write entry points use `@transactional`; lower-level helpers participate in that transaction.
- `repositories/`: queries, eager loading and persistence. Flush writes, never commit or roll back the use case. Repositories do not import schemas, services or HTTP frameworks.
- `mappers/`: pure response shaping, without database access. Eager loading needed by a mapper belongs in the repository.
- `schemas/`: request/response data contracts.
- `models/`: ORM tables and relationships.
- `integrations/`: external provider transport and response decoding.
- `db/`: sessions, transaction handling and connectivity diagnostics.
- `core/`: configuration, security primitives, HTTP dependency adapters and application error translation. Authentication dependencies delegate session-user resolution to the auth service.

HTTP role guards remain in dependencies; ownership and business validation live in services. Internal service helpers are not standalone HTTP endpoints. This is a pragmatic layered architecture: services still use SQLAlchemy Session and ORM types, rather than a fully framework-independent domain model.

Run `python -B -m pytest -q` from `backend`. Boundary tests protect dependency direction; API and transaction tests protect behavior. Database schema and HTTP response shapes are unchanged by this refactor.
