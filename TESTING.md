# Automated tests

The suite includes 69 pytest cases and 45 Cypress browser cases (114 total).
The latest additions contribute 31 backend cases and 28 browser cases.

## Backend

From `backend` on Windows:

```powershell
.\.venv\Scripts\python.exe -B -m pytest -q
```

On other platforms, use `python -m pytest -q` in an environment with
`backend/requirements.txt` installed. `pytest.ini` selects `app/tests`.

Tests override application settings before importing the app. Each test receives
an isolated in-memory SQLite database; no production database or AI API key is
needed. Provider responses are mocked. Coverage includes authentication, role and
ownership restrictions, ticket validation/filtering/pagination, knowledge article
CRUD/search, profile/password changes, Help/Copilot, transaction rollback and
architectural boundaries. Parameterized cases are counted individually.

## Frontend browser tests

From `frontend`:

```powershell
npm ci
npm run test:e2e
```

This starts Vite on `127.0.0.1:5174`, waits for readiness, runs headless Cypress,
and stops the server afterward. The port is strict to avoid testing a different
server accidentally. The first install downloads the Cypress browser binary.

For interactive debugging, run `npm run dev:test` in one terminal and
`npm run cy:open` in another. To run against an already started test server,
use `npm run cy:run`.

Cypress runs the actual React UI in a browser with deterministic intercepted API
responses. These are frontend integration tests, not full live frontend/backend
end-to-end tests. Pytest separately tests the real API and persistence. Browser
coverage includes protected routes, login errors/redirects, password visibility,
registration validation, ticket filtering/pagination/create/error states, profile
updates and role controls. Tests do not suppress uncaught application errors or
use arbitrary sleep timers. Failed runs save screenshots under
`frontend/cypress/screenshots` (ignored by Git).

## Other checks

```powershell
npm run build
npm run lint
```

Run these from `frontend`. Live PostgreSQL behavior, real AI provider responses,
and production deployments are outside this deterministic suite.

Article browser coverage includes rich-text creation/editing, HTML sanitization, legacy text, real synthetic DOCX/PDF imports, rejected file types, draft reset and mobile layout. Fixtures are generated sample documents without user data.
