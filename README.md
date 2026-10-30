# AI-Assisted Support Desk & Knowledge Base Platform

An enterprise-grade, secure, database-backed Support Desk and Knowledge Base platform built with modern full-stack technologies. The system empowers customers to submit and track support inquiries, enables support and administrative personnel to triage and resolve issues, and integrates human-in-the-loop Artificial Intelligence to augment—not replace—human decision-making.

---

## 🌟 Key Features

### 👤 Customer Experience
- **Self-Service Authentication:** Secure user registration, credential validation, and JWT session handling.
- **Ticket Management:** Create tickets with titles, descriptions, categories, and priorities.
- **Conversation Thread:** View chronological conversation history, status updates, and post replies on open tickets.
- **Search & Knowledge Exploration:** Filter public Knowledge Base articles by tags, keywords, and topics.

### 🛡️ Support & Admin Operations
- **Unified Support Dashboard:** Real-time visibility into all tickets across the organization with status, priority, and category filters.
- **Ticket Triage & Assignment:** Change status (`Open`, `In Progress`, `Resolved`, `Closed`), adjust category/priority, and assign tickets to support staff.
- **Knowledge Base Management:** Full CRUD capabilities for authoring, editing, and categorizing help documentation with tags.
- **Dynamic Help Center CMS:** Admin management of frequently asked questions (FAQs) and customer guidance.
- **Profile & Credential Management:** Update user details, avatar images, and manage password changes.

### 🤖 AI-Assisted Support Intelligence (Human-in-the-Loop)
- **Ticket Summarization & Triage Insights:** Automated generation of concise ticket summaries, suggested categories, suggested priorities, and reasoning based on ticket message history.
- **Knowledge-Grounded Draft Replies:** AI draft responses synthesized using relevant Knowledge Base articles as domain context.
- **Advisory Governance:** AI suggestions are strictly advisory and saved to a dedicated `ai_insights` entity. Staff must explicitly review, edit, and approve drafts before messages are posted to customers.
- **Resilient Fallback Handling:** Provider timeouts, connection failures, or malformed LLM responses gracefully degrade without interrupting normal ticket management workflows.
- **Dedicated AI Copilot:** Interactive, conversational assistant with multi-session chat history persisted to PostgreSQL.

---

## 🏗️ System Architecture

The application follows a clean layered architecture pattern:

```
[ Frontend: React 19 + TypeScript + Vite + Tailwind CSS ]
                         │
                    HTTP / REST
                         ▼
[ Backend: FastAPI (Python 3.14) ]
   ├── Routing Layer (FastAPI Routers)
   ├── Dependency & Auth Layer (OAuth2, JWT, Password Hashing)
   ├── Service Layer (Business Logic & Validation)
   ├── Repository Layer (Data Access & Queries)
   └── ORM Layer (SQLAlchemy Models)
                         │
                         ├────────────────────────┐
                         ▼                        ▼
           [ PostgreSQL Relational DB ]   [ AI Inference Provider ]
           (Normalized Tables & Foreign Keys) (OpenAI / Groq API)
```

---

## 🗄️ Database Schema & Entities

The platform uses PostgreSQL with normalized relational tables, explicit foreign keys, timestamps, and indexes:

| Table Name | Primary Key | Key Fields & Foreign Keys | Purpose |
| :--- | :--- | :--- | :--- |
| `roles` | `role_id` | `role_name` (`Customer`, `Support`, `Admin`) | Defines access privilege tiers. |
| `users` | `user_id` | `name`, `email` (unique), `password_hash`, `role_id`, `avatar_url`, `created_at` | Application users and credentials. |
| `ticket_categories` | `category_id` | `category_name` (`Billing`, `Technical`, `Account`, etc.) | Classification categories. |
| `ticket_priorities` | `priority_id` | `priority_name` (`Low`, `Medium`, `High`, `Urgent`), `priority_level` | Urgency ranking. |
| `ticket_statuses` | `status_id` | `status_name` (`Open`, `In Progress`, `Resolved`, `Closed`) | Ticket lifecycle states. |
| `tickets` | `ticket_id` | `title`, `description`, `customer_id` (FK), `assigned_agent_id` (FK), `category_id` (FK), `priority_id` (FK), `status_id` (FK), `created_at`, `updated_at` | Core ticket entities. |
| `ticket_messages` | `message_id` | `ticket_id` (FK), `sender_id` (FK), `message`, `created_at` | Chronological conversation thread. |
| `knowledge_articles`| `article_id` | `title`, `content`, `author_id` (FK), `created_at`, `updated_at` | Help and troubleshooting articles. |
| `tags` & `article_tags`| `tag_id` | `tag_name`, many-to-many junction with articles | Article indexing and search tags. |
| `ai_insights` | `insight_id` | `ticket_id` (FK), `summary`, `suggested_category_id` (FK), `suggested_priority_id` (FK), `suggestion_reason`, `draft_reply`, `model_name`, `created_at` | Persisted, advisory AI analysis. |
| `faqs` | `id` | `question`, `answer`, `category`, `sort_order`, `is_active` | Help Center FAQ management. |
| `ai_chat_messages` | `id` | `user_id` (FK), `session_id`, `role`, `content`, `created_at` | Copilot conversational history. |

---

## 🔐 Authentication & Authorization Design

### Authentication Strategy: JWT with HTTPOnly Cookies & Bearer Tokens
The platform uses **JSON Web Tokens (JWT)** generated via `python-jose` with cryptographic `HS256` signatures and passwords salted and hashed using `bcrypt`:
- **Dual Transport:** Tokens are returned in responses and simultaneously set via secure `HTTPOnly`, `SameSite=Lax` cookies, protecting against Cross-Site Scripting (XSS).
- **Stateless Verification:** Backend dependencies (`get_current_user`) authenticate each request statelessly by verifying signatures, reducing database session lookup latency.
- **Architectural Trade-off:** While server-side sessions allow instantaneous revocation across all nodes, stateless JWTs provide superior horizontal scalability for REST APIs and Single Page Applications (SPAs). Token lifetime is strictly capped at 30 minutes to mitigate exposure windows.

### Role-Based Access Control (RBAC) Matrix

| Endpoint Group | Customer | Support Staff | Administrator |
| :--- | :---: | :---: | :---: |
| **Auth & Profile** (`/api/auth/*`, `/api/profile/*`) | Full Access | Full Access | Full Access |
| **Create Tickets** (`POST /api/tickets/`) | Allowed | - | - |
| **View Tickets** (`GET /api/tickets/`) | Own Tickets Only | All Tickets | All Tickets |
| **Update Tickets** (`PATCH /api/tickets/{id}`) | Blocked (403) | Allowed | Allowed |
| **Post Messages** (`POST /api/tickets/{id}/messages`) | Own Open Tickets | All Tickets | All Tickets |
| **Knowledge Base Authoring** (`POST/PUT/DELETE /api/articles/*`) | Read-only | Allowed | Allowed |
| **AI Analyze & Draft Reply** (`POST /api/tickets/{id}/ai/*`) | Blocked (403) | Allowed | Allowed |
| **Help Center Admin CMS** (`POST/PUT/DELETE /api/help/faqs/*`) | Read-only | Read-only | Allowed |

---

## 🤖 AI Governance & Human-in-the-Loop Workflow

```
[ Customer creates ticket ] 
            │
            ▼
[ Support opens Ticket Detail ] ──► [ Click "Analyze with AI" ]
                                                 │
                                                 ▼
[ Verified Pydantic Contract ] ◄── [ Backend calls LLM with Fast Timeout ]
            │                                    │
            │ (Category / Priority suggestions)  │ (Graceful fallback if provider fails)
            ▼                                    ▼
[ Saved to `ai_insights` table ]      [ Ticket view remains fully operational ]
            │
            ▼
[ Displayed as Advisory Suggestion to Staff ]
            │
            ▼
[ Human Support Officer explicitly Accepts or Overrides suggestions ]
```

1. **Explicit Triggers:** AI analysis is never called automatically on page loads, conserving token costs and avoiding rate limits.
2. **Schema Validation:** LLM responses are parsed and validated against strict Pydantic models. Malformed or hallucinated categories/priorities fall back safely to `None` without crashing the application.
3. **Draft Separation:** Draft replies are stored in `ai_insights.draft_reply` and loaded into an editable composer. Staff must review, refine, and manually send the final reply.

---

## 🚀 Local Setup & Installation

### Prerequisites
- **Python:** 3.11+ (Python 3.14 supported)
- **Node.js:** 18+ (Node 20+ recommended)
- **PostgreSQL:** Local instance or cloud database (e.g. Supabase, Neon, or local service)

---

### Step 1: Backend Setup

1. **Navigate to the backend directory:**
   ```bash
   cd backend
   ```

2. **Create and activate a Python virtual environment:**
   - **Windows (PowerShell):**
     ```powershell
     python -m venv .venv
     .\.venv\Scripts\Activate.ps1
     ```
   - **Linux / macOS:**
     ```bash
     python3 -m venv .venv
     source .venv/bin/activate
     ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure Environment Variables:**
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   Configure your PostgreSQL connection and optional AI provider credentials:
   ```ini
   DATABASE_URL=postgresql://postgres:your_password@localhost:5432/helpdesk
   JWT_SECRET=super_secure_random_key_here
   COOKIE_SECURE=false
   COOKIE_SAMESITE=lax
   ACCESS_TOKEN_EXPIRE_MINUTES=30
   ALLOWED_ORIGIN=http://localhost:5173

   # Optional: OpenAI / Groq API configuration
   AI_BASE_URL=https://api.openai.com/v1/chat/completions
   AI_API_KEY=your_api_key_or_leave_dummy
   AI_MODEL=gpt-4o-mini
   AI_TIMEOUT_SECONDS=10
   ```

5. **Seed Database Schema and Initial Data:**
   Run the seed script to create all database tables and seed lookup roles, categories, priorities, statuses, tags, sample articles, and test user accounts:
   ```bash
   python -m app.seed
   ```

6. **Start the FastAPI Backend Server:**
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
   API interactive documentation will be available at `http://localhost:8000/docs`.

---

### Step 2: Frontend Setup

1. **Open a new terminal and navigate to the frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure Environment:**
   ```bash
   cp .env.example .env
   ```

4. **Start the Vite Development Server:**
   ```bash
   npm run dev
   ```
   The application will be accessible at `http://localhost:5173`.

### Start Both Servers

After completing the backend and frontend setup above, run this from the project root to start both development servers:

```bash
python start.py
```

Open `http://localhost:5173` for the frontend or `http://localhost:8000/docs` for the backend API. Press `Ctrl+C` to stop both servers.

---

## 👥 Seeded Reviewer Test Accounts

The seed script (`app.seed`) provisions the following credentials with default password `password123`:

| Role | Email | Password | Permissions |
| :--- | :--- | :--- | :--- |
| **Customer** | `customer@test.com` | `password123` | Create tickets, view personal tickets, reply to open tickets. |
| **Support** | `support@test.com` | `password123` | View all tickets, update status/priority/assignment, generate AI insights, manage articles. |
| **Admin** | `admin@test.com` | `password123` | Full administrative control, user management, FAQ management. |

---

## 📡 API Overview

| Method | Endpoint | Description | Access |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register new user account | Public |
| `POST` | `/api/auth/login` | Authenticate user & issue JWT | Public |
| `POST` | `/api/auth/logout` | Clear auth token / session cookie | Authenticated |
| `GET` | `/api/auth/me` | Fetch authenticated user profile | Authenticated |
| `GET` | `/api/tickets/` | List tickets (filtered by role & parameters) | Authenticated |
| `POST` | `/api/tickets/` | Create a new support ticket | Customer |
| `GET` | `/api/tickets/{id}` | Get ticket details and conversation thread | Customer (Owner) / Staff |
| `PATCH` | `/api/tickets/{id}` | Update status, priority, category, or assignment | Support / Admin |
| `POST` | `/api/tickets/{id}/messages` | Add message to ticket conversation | Authorized User |
| `POST` | `/api/tickets/{id}/ai/analyze` | Generate summary & triage recommendations | Support / Admin |
| `POST` | `/api/tickets/{id}/ai/draft-reply` | Generate KB-grounded draft reply | Support / Admin |
| `GET` | `/api/articles/` | Search & list Knowledge Base articles | Authenticated |
| `POST` | `/api/articles/` | Create new Knowledge Base article | Support / Admin |
| `PUT/DELETE`| `/api/articles/{id}` | Update or delete Knowledge Base article | Support / Admin |
| `GET/POST`| `/api/profile/*` | View profile, change password, upload avatar | Authenticated |
| `GET/POST`| `/api/help/faqs` | View FAQs / Manage Help Center questions | Authenticated / Admin |
| `POST/GET`| `/api/ai/chat`, `/api/ai/history` | AI Copilot conversational assistant | Authenticated |

---

## 🧪 Automated Testing

The backend includes a comprehensive automated test suite with **22 passing tests** utilizing `pytest` and FastAPI's `TestClient`:

```bash
cd backend
.\.venv\Scripts\pytest
```

### Covered Test Scenarios:
1. **Registration Flow:** Verifies successful account creation and rejects duplicate email addresses (`400 Bad Request`).
2. **Authentication Flow:** Validates correct password authentication and asserts failure on incorrect passwords.
3. **Protected Endpoint Security:** Asserts that unauthenticated requests to protected endpoints return `401 Unauthorized`.
4. **Data Isolation:** Enforces customer boundary protection—ensures a customer cannot view or modify another customer's ticket (`403 Forbidden`).
5. **Ticket Workflow Rules:** Asserts that tickets transition through allowed statuses and prevents customer messages on closed tickets.
6. **AI Schema Validation:** Tests that AI classification outputs adhere to validated response schemas and safely reject malformed outputs.
7. **Graceful Failure Handling:** Verifies that external AI provider timeouts or network exceptions never break normal ticket viewing.
8. **Profile, Help Center & Copilot Endpoints:** End-to-end regression coverage across auxiliary platform modules.

---

## ⚖️ Trade-offs & Future Improvements

- **Stateless Tokens vs. Server Revocation:** We opted for JWTs stored in HTTPOnly cookies for rapid, stateless validation across microservices without continuous DB hits. An enterprise improvement would be implementing a Redis-backed token denylist for instant revocation.
- **Vector Search / Semantic Retrieval:** Current Knowledge Base context retrieval uses keyword and tag matching. Future enhancements will introduce vector embeddings (e.g. pgvector) for semantic document retrieval.
- **Streaming Responses:** Streaming AI responses (Server-Sent Events) would enhance conversational responsiveness for long-form reply drafting.
