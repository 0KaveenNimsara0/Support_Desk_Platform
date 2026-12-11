# Cypress end-to-end tests

The live workflow spec adds 125 browser E2E cases for ticket creation, customer
replies, administrator replies and assignment/unassignment, and replies from
the assigned support agent. These cases use the real frontend and backend
rather than intercepting API responses.

## Required environment

Run against a dedicated test database because cases create tickets and messages
and do not delete customer-support records. Provision these active accounts:

- `CYPRESS_customerEmail` / `CYPRESS_customerPassword`: verified Customer
- `CYPRESS_adminEmail` / `CYPRESS_adminPassword`: Admin
- `CYPRESS_supportEmail` / `CYPRESS_supportPassword`: active Support agent

The configured Support account must be returned by `GET /api/admin/support-agents`.

## Run

Start the backend and its dependencies first from the repository root:

```powershell
python start.py
```

In another terminal, from `frontend`:

```powershell
$env:CYPRESS_customerEmail = "customer@example.test"
$env:CYPRESS_customerPassword = "..."
$env:CYPRESS_adminEmail = "admin@example.test"
$env:CYPRESS_adminPassword = "..."
$env:CYPRESS_supportEmail = "support@example.test"
$env:CYPRESS_supportPassword = "..."
npm run test:e2e
```

`test:e2e` starts Vite on port 5174 and runs Cypress. The Vite development
proxy forwards `/api` requests to the backend on port 8000.
