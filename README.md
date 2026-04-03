# TicketAI — AI-Powered Support Ticket Triage

> A full-stack application that classifies support tickets using local NLP/heuristic logic, persists data in SQLite, and serves a polished React frontend — all containerized with Docker Compose. No external AI APIs.

---

## Quick Start (Docker)

```bash
# Clone / unzip the project
cd "AI-Powered Support Ticket Triage"

# Build and start everything
docker-compose up --build

# Access the app
# Frontend:  http://localhost:3000
# Backend:   http://localhost:3001
# Health:    http://localhost:3001/health
```

> **SQLite data persists** across restarts via a named Docker volume (`ticket-triage-db`).

---

## Local Development (without Docker)

### Backend

```bash
cd backend
npm install
cp .env.example .env
npm run dev          # runs on http://localhost:3001
```

### Frontend

```bash
cd frontend
npm install
npm run dev          # runs on http://localhost:3000
```

> The Vite dev server automatically proxies `/tickets` and `/health` to `localhost:3001`.

---

## Running Tests

```bash
cd backend
npm test
```

Expected output: **~24 tests passing** across two suites (`analyzer.test.js`, `priority.test.js`).

---

## API Reference

### `POST /tickets/analyze`

Analyzes a support ticket and persists the result.

**Request:**
```json
{ "message": "My app crashes with a 500 error and I need urgent help" }
```

**Response `201`:**
```json
{
  "success": true,
  "ticket": {
    "id": 1,
    "message": "My app crashes with a 500 error...",
    "category": "Technical",
    "priority": "P0",
    "urgency": true,
    "confidence": 0.85,
    "keywords": ["crash", "error", "500"],
    "signals": ["keyword:crash", "keyword:error", "urgency:urgent"],
    "created_at": "2024-04-01T12:00:00.000Z"
  }
}
```

**Validation errors `400`:** Missing message, too short (<5 chars), too long (>5000 chars).

---

### `GET /tickets`

Returns all analyzed tickets, latest first (max 100).

**Response `200`:**
```json
{
  "success": true,
  "count": 5,
  "tickets": [ ... ]
}
```

### `GET /health`
```json
{ "status": "ok", "timestamp": "..." }
```

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                   Frontend (React + Nginx)                │
│  TicketForm → ResultPanel → TicketTable                  │
│  Port 3000 → Nginx proxies /tickets, /health → backend   │
└─────────────────────────┬───────────────────────────────┘
                          │ HTTP
┌─────────────────────────▼───────────────────────────────┐
│                Backend (Node.js + Express)                │
│                                                          │
│  Route → Validation Middleware → Controller              │
│                                    ↓                     │
│                               Service Layer              │
│                              ↙         ↘                 │
│                      Analyzer          Database          │
│                   (NLP Engine)       (SQLite via         │
│                  config/keywords     better-sqlite3)     │
└──────────────────────────────────────────────────────────┘
```

### Layer Responsibilities

| Layer | File | Responsibility |
|---|---|---|
| **Router** | `routes/tickets.js` | Maps HTTP verbs/paths |
| **Middleware** | `middleware/validation.js` | Input validation, sanitization |
| **Controller** | `controllers/ticketController.js` | HTTP adapter, formats responses |
| **Service** | `services/ticketService.js` | Orchestrates analyzer + DB |
| **Analyzer** | `analyzer/ticketAnalyzer.js` | NLP classification engine |
| **Config** | `config/keywords.js` | All keyword rules (no hardcoding in logic) |
| **Database** | `db/database.js` | SQLite singleton + query helpers |

---

## Data Model

```sql
CREATE TABLE tickets (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  message     TEXT    NOT NULL,            -- raw ticket text
  category    TEXT    NOT NULL,            -- Billing|Technical|Account|Feature Request|Security|Other
  priority    TEXT    NOT NULL,            -- P0|P1|P2|P3
  urgency     INTEGER NOT NULL DEFAULT 0, -- 0 or 1 (boolean)
  confidence  REAL    NOT NULL,            -- 0.10–0.99
  keywords    TEXT    NOT NULL,            -- JSON array of matched terms
  signals     TEXT    NOT NULL,            -- JSON array of detection signals
  created_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

**Why SQLite?** Zero infrastructure — no separate database service to run, a single file, and `better-sqlite3` provides a synchronous API that keeps the code simple and testable. The named Docker volume ensures persistence across container restarts.

---

## Classification Logic

### Algorithm Pipeline

1. **Normalize** — lowercase, collapse whitespace
2. **Score** — each category gets a weighted score from keyword matches
3. **Classify** — highest score wins; zero score → "Other"
4. **Urgency** — separate pass over urgency signal set
5. **Priority** — rule-matrix lookup (category × urgency)
6. **Confidence** — `topScore / (topScore + secondScore)` scaled by absolute strength, clamped to [0.1, 0.99]
7. **Extract** — all matched terms returned as `keywords`; full signal set (with prefixes) returned as `signals`

### Categories

| Category | Key Signals |
|---|---|
| Billing | invoice, payment, charge, refund, subscription |
| Technical | error, bug, crash, not working, outage, timeout |
| Account | password, locked out, 2FA, sign in, delete account |
| Feature Request | feature, suggestion, would be great, please add |
| **Security** ⚡ | hacked, breach, unauthorized, phishing, compromised |
| Other | (no strong match) |

### Priority Matrix

| Category | No Urgency | Urgent |
|---|---|---|
| **Security** | **P0** | **P0** |
| Technical | P2 | P0 |
| Billing | P2 | P0 |
| Account | P2 | P1 |
| Feature Request | P2 | P2 |
| Other | P3 | P2 |

---

## Custom Rule: Security Escalation

### What it does
Any ticket containing security-related signals — `hacked`, `breach`, `unauthorized access`, `phishing`, `malware`, `compromised`, `data leak`, `identity theft`, `fraud`, etc. — is **always assigned category `Security` and priority `P0`**, regardless of urgency keywords or other category scores.

### Why
Security incidents have an **asymmetric cost of failure**:
- A false positive (non-security ticket flagged as Security P0) costs a few minutes of an engineer's time.
- A false negative (a real breach flagged as P2 Technical) could cost user data, regulatory fines, and reputational damage.

The Security keyword set uses high weights (4–5 vs. 1–3 for other categories) to make it extremely unlikely for a genuine security ticket to be outscored. The priority override in `config/keywords.js → PRIORITY_MATRIX` hard-codes `Security → P0`, bypassing the standard priority rules entirely.

### Demo
Submit this ticket to see the custom rule in action:
> *"I think my account has been hacked. Someone is logging in from a different country — unauthorized access. Please help urgently."*

Expected result: **Category: Security · Priority: P0 · Red alert banner visible in UI**

---

## Reflection

### Design Decisions

**Why Node.js + Express?** Fast to set up, excellent ecosystem, and synchronous SQLite (`better-sqlite3`) avoids callback complexity. For a service like this, raw throughput isn't the bottleneck — latency of NLP computation (which is purely CPU-bound in-memory work) is.

**Why heuristic/keyword classification?** The constraint (no external AI APIs) makes this the only realistic approach. Keyword-based classification is interpretable, debuggable, and fast. The config-driven design means a product manager could update keywords without touching logic.

**Why config-driven keywords?** Separating rules from logic (Open/Closed Principle) means the classifier can be tuned without regression risk. Adding a new category is two steps: add to `CATEGORIES`, add to `PRIORITY_RULES`.

**Why SQLite over Postgres?** For this scale (a triage demo), SQLite with WAL mode is more than sufficient and eliminates a whole service dependency. Migrating to Postgres later would require only changing the `db/database.js` module.

### Trade-offs

- **Accuracy**: Keyword matching is brittle for ambiguous tickets. "My account was charged and it's really buggy" will split scores between Billing and Technical. With more time, TF-IDF weighting or a lightweight embedded classifier (e.g., a locally-running ONNX model) would improve accuracy.
- **Confidence score**: The current confidence formula is a reasonable heuristic but doesn't have probabilistic meaning. A proper calibrated classifier would produce better confidence estimates.
- **No auth**: Tickets are public within the network. In production, this would need authentication + multi-tenancy.
- **Single-page ticket view**: The table shows a truncated message. A detail/expand view would improve usability.

### What I'd Improve With More Time

1. **Lightweight local ML model**: Use `compromise.js` for POS tagging or an ONNX zero-shot classifier for much better accuracy — still no external APIs.
2. **Ticket detail modal**: Click a row to expand full text, signals, and edit category/priority manually.
3. **Webhook/notification system**: Trigger an alert when a P0 ticket arrives.
4. **Pagination + search**: The current 100-ticket cap is sufficient for demo; search and pagination would be needed for production.
5. **Audit log**: Track manual overrides and re-classifications for model improvement feedback loops.

---

## Project Structure

```
.
├── backend/
│   ├── src/
│   │   ├── analyzer/ticketAnalyzer.js   ← NLP engine
│   │   ├── config/keywords.js           ← All keyword rules
│   │   ├── controllers/ticketController.js
│   │   ├── db/database.js               ← SQLite
│   │   ├── middleware/validation.js
│   │   ├── routes/tickets.js
│   │   ├── services/ticketService.js
│   │   └── app.js
│   ├── tests/
│   │   ├── analyzer.test.js
│   │   └── priority.test.js
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── TicketForm.jsx
│   │   │   ├── ResultPanel.jsx
│   │   │   ├── TicketTable.jsx
│   │   │   └── StatusBadge.jsx
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── nginx.conf
│   ├── vite.config.js
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```
