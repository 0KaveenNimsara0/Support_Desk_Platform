# 🚀 AI-Assisted Support Desk & Knowledge Base Platform (Backend)

Welcome to the Backend documentation for the **AI-Assisted Support Desk & Knowledge Base Platform**. This backend was designed following clean software engineering principles (Layered Architecture: Route ➔ Service ➔ Repository ➔ Database) while remaining clear, simple, and explainable for a fresh graduate level.

---

## 📑 Table of Contents
1. [Project Overview & Architecture](#-project-overview--architecture)
2. [Folder Architecture & Design Pattern](#-folder-architecture--design-pattern)
3. [Database Schema & ERD Relationships](#-database-schema--erd-relationships)
4. [Authentication & Authorization](#-authentication--authorization)
5. [AI Integration & Cost Control](#-ai-integration--cost-control)
6. [API Endpoints Overview](#-api-endpoints-overview)
7. [Environment Variables & Setup Guide](#-environment-variables--setup-guide)
8. [Automated Testing](#-automated-testing)
9. [Pre-seeded Reviewer Accounts](#-pre-seeded-reviewer-accounts)
10. [Design Decisions, Trade-offs & Limitations](#-design-decisions-trade-offs--limitations)
11. [Screen Recording Guide (Live Extension Tips)](#-screen-recording-guide-live-extension-tips)

---

## 🌟 Project Overview & Architecture

This application powers an enterprise support desk where:
- **Customers** register, open support tickets, view only their own ticket history, and communicate with support staff.
- **Support Agents & Admins** review all customer tickets, manage ticket statuses, assign agents, and curate knowledge base articles.
- **AI Engine (Backend-Driven)** provides assistive capabilities: generating issue summaries, suggesting ticket category/priority/sentiment, and drafting contextual responses using Knowledge Base articles. **AI suggestions are purely advisory and require human approval.**

### Tech Stack
- **Language / Framework**: Python 3.14+, FastAPI (high performance, automatic OpenAPI documentation, asynchronous capabilities)
- **Database ORM**: SQLAlchemy 2.0 (Modern type-safe `Mapped` column definitions) with `psycopg3` driver
- **Relational Database**: PostgreSQL (Production) / SQLite in-memory (Automated tests)
- **Authentication**: JWT signed with HMAC-SHA256, transmitted in secure **HttpOnly Cookies** (mitigates XSS attacks)
- **Password Hashing**: Argon2 (Argon2id winner of Password Hashing Competition, GPU/ASIC cracking resistant)
- **Schema Validation**: Pydantic v2 (Fast C-based data validation and serialization)
- **Testing**: Pytest with FastAPI TestClient (100% pass rate across 17 test suites)

---

## 📁 Folder Architecture & Design Pattern

We adopted the standard **Controller-Service-Repository** pattern. This separates concerns so each layer has a single responsibility:

```
backend/
├── app/
│   ├── core/                  # Security utilities & configuration
│   │   ├── config.py          # Settings from .env via Pydantic BaseSettings
│   │   ├── deps.py            # FastAPI dependency injection (get_current_user, require_role)
│   │   └── security.py        # Argon2 hashing & JWT creation/verification
│   │
│   ├── db/                    # Database session & engine
│   │   └── session.py         # SQLAlchemy Engine & get_db generator
│   │
│   ├── models/                # SQLAlchemy ORM Database Models (3NF compliant)
│   │   ├── user.py            # User model
│   │   ├── role.py            # Role model (Customer, Support, Admin)
│   │   ├── tickets.py         # Ticket model
│   │   ├── ticketCategory.py  # Categories (Billing, Technical, etc.)
│   │   ├── ticketPrioritey.py # Priorities (Low, Medium, High, Urgent)
│   │   ├── ticketStatus.py    # Statuses (Open, In Progress, Resolved, Closed)
│   │   ├── sentiments.py      # Sentiments (Positive, Neutral, Negative)
│   │   ├── ticket_message.py  # Messages in a ticket
│   │   ├── knowledge_article.py # Knowledge base articles
│   │   ├── tag.py             # Tags (Many-to-Many with articles)
│   │   └── ai_insight.py      # AI suggestions and history
│   │
│   ├── repositories/          # Data Access Layer (Pure DB Queries)
│   │   ├── user_repo.py
│   │   ├── ticket_repo.py
│   │   ├── message_repo.py
│   │   ├── article_repo.py
│   │   ├── ai_insight_repo.py
│   │   └── ... (category, priority, status, role, sentiment, tag repos)
│   │
│   ├── schemas/               # Pydantic Schemas (Input Validation & Output Serialization)
│   │   ├── user_schema.py     # UserRegister, UserLogin, UserOut
│   │   ├── ticket_schema.py   # TicketCreate, TicketUpdate, TicketOut
│   │   ├── message_schema.py  # MessageCreate, MessageOut
│   │   ├── article_schema.py  # ArticleCreate, ArticleUpdate, ArticleOut
│   │   ├── ai_schema.py       # AIAnalyzeOut, AIDraftReplyOut
│   │   └── common_schema.py   # Lookup response schemas
│   │
│   ├── services/              # Business Logic Layer (Authorization & Validation rules)
│   │   ├── auth_service.py    # Registration, duplicate check, login verification
│   │   ├── ticket_service.py  # Role-based ticket querying & status rules
│   │   ├── message_service.py # Message validation & Closed ticket checks
│   │   ├── article_service.py # KB article management
│   │   ├── ai_service.py      # OpenAI-compatible API caller & fallback handling
│   │   └── lookup_service.py  # Dropdown reference data retrieval
│   │
│   ├── routes/                # Presentation / Controller Layer (HTTP Endpoints)
│   │   ├── auth_routes.py     # /api/auth/*
│   │   ├── ticket_routes.py   # /api/tickets/*
│   │   ├── article_routes.py  # /api/articles/*
│   │   ├── ai_routes.py       # /api/tickets/{id}/ai/*
│   │   └── lookup_routes.py   # /api/lookup/*
│   │
│   ├── tests/                 # Automated Pytest Suite
│   │   ├── conftest.py        # Fixtures, SQLite in-memory DB, TestClient
│   │   ├── test_auth.py       # Auth integration tests
│   │   ├── test_tickets.py    # Ticket CRUD & RBAC authorization tests
│   │   └── test_ai.py         # AI validation, fallback, & fault-tolerance tests
│   │
│   ├── database.py            # SQLAlchemy Base declaration
│   ├── main.py                # FastAPI Application Factory & CORS configuration
│   └── seed.py                # Database population script with initial data
│
├── .env                       # Active environment configuration
├── .env.example               # Template environment configuration
└── requirements.txt           # Project dependencies
```

---

## 🗄️ Database Schema & ERD Relationships

The database is normalized to **Third Normal Form (3NF)**:

```
[roles] 1 ──── ∞ [users]
                    │
                    ├── 1 ──── ∞ [tickets] (as customer)
                    ├── 1 ──── ∞ [tickets] (as assigned_agent)
                    ├── 1 ──── ∞ [ticket_messages] (as sender)
                    └── 1 ──── ∞ [knowledge_articles] (as author)

[ticket_categories] 1 ──── ∞ [tickets]
[ticket_priorities] 1 ──── ∞ [tickets]
[ticket_statuses]   1 ──── ∞ [tickets]

[tickets] 1 ──── ∞ [ticket_messages] (CASCADE DELETE)
[tickets] 1 ──── ∞ [ai_insights]    (CASCADE DELETE)

[knowledge_articles] ∞ ──── ∞ [tags] (via knowledge_article_tags)
[sentiments]         1 ──── ∞ [ai_insights]
```

### Key Constraints & Indexes
- Foreign key constraints ensure referential integrity.
- Cascading deletes are enforced on `ticket_messages` and `ai_insights` so removing a ticket cleans child records.
- Indexes on `users(email)`, `tickets(customer_id)`, `tickets(status_id)`, `tickets(assigned_to)` optimize query performance.

---

## 🔐 Authentication & Authorization

### Why JWT in HttpOnly Cookies?
1. **Stateless & Scalable**: The server verifies the token signature without database session lookups on every request.
2. **XSS Protection**: By placing the JWT inside an **`HttpOnly`** cookie, JavaScript in the browser cannot read or steal the token (`document.cookie` cannot access it).
3. **CSRF & SameSite**: The cookie is configured with `SameSite=Lax` and `Secure=False` in development (`True` in production HTTPS).

### Role-Based Access Control (RBAC)
FastAPI dependencies (`require_role("Support", "Admin")`) guard every non-public endpoint:
- **Customer**:
  - Can create tickets and view **only their own** tickets (`WHERE customer_id = current_user.user_id`).
  - Cannot access or tamper with another customer's ticket even if manipulating the URL ID (enforced in `ticket_service.py` ➔ returns `403 Forbidden`).
  - Can append messages only to non-closed tickets.
- **Support & Admin**:
  - Can view all customer tickets.
  - Can update ticket status, category, priority, and assign agents.
  - Can trigger AI analysis and draft reply generation.
  - Can create, edit, and delete Knowledge Base articles.

---

## 🤖 AI Integration & Cost Control

### 1. Backend-Originated Calls
The AI model API key (`AI_API_KEY`) is stored strictly in backend environment variables and **never exposed to the frontend**.

### 2. Guardrails & Validation
- **Structured JSON Output**: Prompts enforce JSON responses.
- **Strict DB Validation**: Category and Priority suggestions returned by the AI are checked against valid entries in the database. If the AI hallucinations an invalid category, the system **safely falls back to `None`** without crashing.
- **Human-in-the-Loop**: AI suggestions are purely advisory. An agent must explicitly choose to apply them or ignore them.
- **Failure Tolerance**: If the AI provider times out or fails (503/502), the ticket workflow continues uninterrupted. Users can still create, view, and reply to tickets normally.

### 3. Cost & Call Control
- AI calls are **never** triggered on page loads or refreshes.
- Endpoints (`/api/tickets/{id}/ai/analyze` and `/api/tickets/{id}/ai/draft-reply`) require an **explicit user action (button click)** by an authorized Support/Admin user.

---

## 🌐 API Endpoints Overview

| Method | Endpoint | Purpose | Access Control |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register new user account | Public |
| `POST` | `/api/auth/login` | Authenticate user & set HttpOnly cookie | Public |
| `POST` | `/api/auth/logout` | Clear cookie & terminate session | Authenticated |
| `GET` | `/api/auth/me` | Fetch current logged-in user info | Authenticated |
| `POST` | `/api/tickets` | Create a new ticket | Customer |
| `GET` | `/api/tickets` | List tickets (Customer: own; Support/Admin: all) | Authenticated |
| `GET` | `/api/tickets/{id}` | Get ticket details and full message history | Authorized User |
| `PATCH` | `/api/tickets/{id}` | Update status, priority, category, or agent | Support / Admin |
| `POST` | `/api/tickets/{id}/messages` | Add comment/message to a ticket | Authorized User |
| `GET` | `/api/articles` | Search and list Knowledge Base articles | Authenticated |
| `POST` | `/api/articles` | Create a new KB article | Support / Admin |
| `GET` | `/api/articles/{id}` | Get single article details | Authenticated |
| `PUT` | `/api/articles/{id}` | Update article content/tags | Support / Admin |
| `DELETE`| `/api/articles/{id}` | Delete a KB article | Support / Admin |
| `POST` | `/api/tickets/{id}/ai/analyze` | AI summary, category, priority, sentiment | Support / Admin |
| `POST` | `/api/tickets/{id}/ai/draft-reply` | Generate AI reply using KB context | Support / Admin |
| `GET` | `/api/lookup/*` | Reference lookups (categories, priorities, etc.) | Authenticated |
| `GET` | `/api/health` | Health check endpoint | Public |

---

## ⚙️ Environment Variables & Setup Guide

### 1. Environment Configuration (`.env`)
Create a `.env` file inside `backend/` using `.env.example`:
```env
DATABASE_URL=postgresql://postgres:root@localhost:5432/helpdesk
JWT_SECRET=super_secret_jwt_key_for_assignment_testing_123
COOKIE_SECURE=false
COOKIE_SAMESITE=lax
ACCESS_TOKEN_EXPIRE_MINUTES=60
ALLOWED_ORIGIN=http://localhost:5173

AI_API_KEY=your_openai_api_key
AI_MODEL=gpt-4o-mini
AI_TIMEOUT_SECONDS=30

# Optional SMTP delivery for ticket notifications
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USERNAME=your_smtp_username
SMTP_PASSWORD=your_smtp_password
SMTP_FROM_EMAIL=support@example.com
SMTP_USE_TLS=true
SMTP_TIMEOUT_SECONDS=15
FRONTEND_BASE_URL=http://localhost:5173
NOTIFICATION_WORKER_POLL_SECONDS=2
LOG_LEVEL=INFO
```

### 2. Setup & Database Seeding
Activate the virtual environment and install dependencies:
```bash
cd backend
# Windows
.venv\Scripts\activate

# Install dependencies (if needed)
pip install -r requirements.txt

# Run the automated seed script
python -m app.seed
```

For an existing PostgreSQL database, apply both notification migrations before starting the worker:
```bash
psql -h localhost -U postgres -d helpdesk -f migrations/001_notification_inbox.sql
psql -h localhost -U postgres -d helpdesk -f migrations/002_notification_worker.sql
```

Run `python start.py` from the repository root to start the API, frontend, and notification worker together. The worker stores notifications and sends emails from a durable queue, retrying SMTP failures up to five times. In-app notifications work without SMTP. Email delivery requires valid SMTP settings in `backend/.env`; missing SMTP host/sender settings are logged and emails are skipped. Ticket creation, replies, assignments, and status/priority/category updates notify the ticket customer and assigned agent. Unassigned tickets notify active support/admin users. Ticket creators receive their own creation notification; for other events, the event actor is excluded.

### 3. Run the Backend Server
```bash
python -m uvicorn app.main:app --reload --port 8000
```
Swagger UI will be available at: `http://localhost:8000/docs`

---

## 🧪 Automated Testing

Automated tests use an in-memory SQLite database via `pytest` and `fastapi.testclient.TestClient`. Tests do not touch or modify your real PostgreSQL database.

Run all tests:
```bash
python -m pytest app/tests -v
```

### Test Coverage Highlights (17 passing tests)
- `test_register_new_user`: Successful registration & verifies password hash is never exposed.
- `test_register_duplicate_email`: Rejects duplicate email with HTTP 400.
- `test_login_success`: Successful password authentication & HttpOnly cookie issuance.
- `test_login_fail_wrong_password`: Rejects wrong password with HTTP 401.
- `test_auth_me_authenticated` & `test_auth_me_unauthenticated`: Validates protected routes.
- `test_logout`: Verifies cookie invalidation.
- `test_customer_create_ticket` & `test_customer_view_own_ticket`: Ticket CRUD for customers.
- `test_customer_cannot_view_others_ticket`: Ensures Customer A cannot access Customer B's ticket (HTTP 403).
- `test_support_view_all_tickets` & `test_support_update_ticket_status`: Verifies staff privileges.
- `test_customer_cannot_update_ticket_status`: Ensures Customers cannot modify status/priority (HTTP 403).
- `test_ai_classification_output_validated`: Validates AI suggested category/priority/sentiment.
- `test_ai_malformed_or_invalid_category_fallback`: Confirms hallucinated AI responses fall back safely to `None`.
- `test_ai_provider_failure_does_not_break_ticket_viewing`: Confirms ticket reading remains functional if AI provider fails.

---

## 👥 Pre-seeded Reviewer Accounts

After running `python -m app.seed`, three pre-configured accounts are available:

| Role | Email | Password |
|---|---|---|
| **Customer** | `customer@test.com` | `password123` |
| **Support Agent** | `support@test.com` | `password123` |
| **Admin** | `admin@test.com` | `password123` |

---

## ⚖️ Design Decisions, Trade-offs & Limitations

| Decision | Rationale | Trade-off / Limitation |
|---|---|---|
| **JWT in HttpOnly Cookie** | Prevents XSS script access while remaining stateless. | Requires CSRF protection (`SameSite=Lax`) and token revocation before expiry requires a blocklist or short expiry (set to 60m). |
| **Argon2 Password Hashing** | Modern memory-hard hashing algorithm resistant to GPU cracking. | Slightly higher memory/CPU footprint per login compared to simple SHA/MD5 (which are insecure). |
| **Repository Pattern** | Decouples SQL queries from business logic; makes unit testing and query optimization straightforward. | Introduces an extra abstraction layer compared to calling `db.query()` directly in route handlers. |
| **UUID for User Identifiers** | Prevents ID enumeration attacks (sequential integer IDs allow attackers to guess user counts or crawl profiles). | Slightly larger storage footprint (128-bit vs 64-bit bigint), though negligible for web app scale. |
| **Keyword Context for AI Drafts** | Fast, simple, and explainable without requiring vector databases or external embedding services. | Simple keyword matching may miss subtle semantic synonyms compared to full vector search. |

---

## 🎥 Screen Recording Guide (Live Extension Tips)

During the required 6–8 minute recording, you must live-implement the `sentiment` classification field:

1. **Explain the Architecture**: Mention the Route ➔ Service ➔ Repository flow and why JWT is stored in an HttpOnly cookie.
2. **Demonstrate User Flows**:
   - Register/login as `customer@test.com` ➔ create ticket.
   - Login as `support@test.com` ➔ view all tickets ➔ update status.
3. **Live Extension Walkthrough**:
   - The database already contains the `sentiments` table (`Positive`, `Neutral`, `Negative`) and `AIInsight.sentiment_id`.
   - In `app/schemas/ai_schema.py`, point to `sentiment: Optional[str] = None` in `AIAnalyzeOut`.
   - In `app/services/ai_service.py`, show how the prompt requests `"sentiment": Choose ONE from ["Positive", "Neutral", "Negative"]`, and how `sentiment_repo.get_by_name(db, sentiment_name)` validates it.
   - Demonstrate: If the AI returns an invalid value, `matched_sentiment` becomes `None` (safe fallback without crashing the app).
   - Show the passing test `test_ai_malformed_or_invalid_category_fallback` in `app/tests/test_ai.py`.


## Backend layer responsibilities

- `app/routes`: HTTP paths, dependency injection, role guards, and delegation to services. Authentication cookies are handled by `app/core/auth_cookies.py`.
- `app/services`: business rules, JWT issuance, request DTO handling, and response DTO mapping, including Help/FAQ management and Copilot replies/history.
- `app/repositories`: SQLAlchemy queries and persistence. Copilot exchanges save both messages in one transaction; history reads/deletes are scoped to the authenticated user.
- `app/schemas`: Pydantic request and response DTOs. This is the DTO layer; `app/mappers/response_mapper.py` flattens ORM relationships into public responses without exposing database models or password hashes.

Help information, article lists, health checks, and success messages have explicit response DTOs, alongside the existing ticket, authentication, AI, and FAQ contracts. API paths and JSON field names are preserved.


Layer audit: DTOs in `app/schemas` contain field definitions and validation constraints only. Model conversion lives in `app/mappers`; external AI HTTP calls live in `app/integrations`. Services own publication defaults, AI context limits, access decisions, and workflow orchestration. Repositories own query filters, relationship loading, persistence, and transaction handling. Route authentication dependencies and cookie transport are HTTP responsibilities.


## Layer boundaries and transactions

Routes own HTTP handling and authentication dependencies. Services orchestrate
use cases and raise framework-independent errors from `core/errors.py`.
`core/error_handlers.py` maps them to HTTP status codes and the existing `detail`
response format. Authentication resolves users through `user_repo`.

Public write use cases use `@transactional` from `db/unit_of_work.py`. Repositories
flush changes to obtain IDs and database defaults, but do not commit or roll back
the whole transaction. The outermost use case commits after response DTO creation;
failures roll back all writes in that operation. Lower-level service helpers and
repository writes must run inside a transactional use case or an explicitly
managed transaction. Each request receives its own SQLAlchemy session.

Ticket list repositories preload messages and senders to preserve the response
contract without additional queries during mapping. Tests enforce layer boundaries,
atomic rollback, nested commits, and query-free list mapping. Services still use
SQLAlchemy sessions and models; this is a layered application, not a persistence-
independent domain architecture.
