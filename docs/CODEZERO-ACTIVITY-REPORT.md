# TestPilot AI – Technical & CodeZero Activity Documentation

**Project:** TestPilot AI (MERN Stack QA Management Platform)  
**Repository:** https://github.com/bharathbasineni/TestPilot-AI  
**Document Type:** Comprehensive Technical & CodeZero Activity Report  

---

## 1. Project Overview

**TestPilot AI** is a full-stack Quality Assurance (QA), test case management, test execution tracking, and bug reporting platform built with the **MERN** stack (**MongoDB, Express.js, React, Node.js**). It provides QA engineers and development teams with a centralized web interface to organize projects, author test cases, record execution outcomes (`Passed`, `Failed`, `Blocked`), manage bug lifecycles, and export execution reports to CSV.

> **Scope Clarification:** All core QA management workflows, REST API endpoints, MongoDB persistence, and reporting features described in this document are implemented in the repository. AI-assisted features (automated test generation and AI bug triage) are planned future enhancements and are **not** yet implemented in the codebase.

---

## 2. Problem Statement

Software teams—especially in small-to-medium projects and academic/internship environments—frequently track test cases in spreadsheets, execution notes in chat threads, and defects in separate issue lists. This leads to:

- Lack of traceability between a **Project**, its **Test Cases**, its **Test Executions**, and resulting **Bug Reports**.
- No real-time visibility into pass rates, blocked runs, or open defect counts.
- Manual, error-prone status updates and difficulty exporting audit-ready execution histories.

TestPilot AI addresses these gaps by unifying project organization, test authoring, execution recording, defect tracking, and CSV reporting behind a single MongoDB-backed REST API and React dashboard.

---

## 3. Project Objectives

1. **Centralize QA Artifacts:** Store Projects, Test Cases, Test Executions, and Bug Reports in structured MongoDB collections with relational ObjectId references.
2. **Enforce Schema & Input Integrity:** Validate payloads and identifiers consistently using Mongoose schemas, `assertValidObjectId`, and centralized Express error handling.
3. **Provide Real-Time Quality Visibility:** Surface live pass-rate charts, KPI cards, recent execution logs, and API/database connectivity status in a responsive React UI.
4. **Support Auditability:** Maintain chronological execution history with environment, executor, and notes fields, plus client-side CSV export.
5. **Verify Code & Integration Quality:** Conduct structured CodeZero reviews and automated verification (`node --test`, `oxlint`, `vite build`) without introducing regressions.

---

## 4. Technology Stack

| Layer | Technology | Version / Role (from `package.json`) |
| :--- | :--- | :--- |
| **Database** | MongoDB + Mongoose ODM | `mongoose ^9.13.3` |
| **Backend Runtime & Framework** | Node.js + Express.js | `express ^5.3.0` (ESM `"type": "module"`) |
| **Backend Middleware** | `cors`, `helmet`, `morgan`, `dotenv` | `cors ^2.8.6`, `helmet ^9.0.0`, `morgan ^1.12.1`, `dotenv ^18.0.10` |
| **Frontend Framework** | React + Vite | `react ^19.3.1`, `react-dom ^19.3.1`, `vite ^8.4.0` |
| **Routing & HTTP Client** | React Router DOM + Axios | `react-router-dom ^7.18.7`, `axios ^1.22.0` |
| **UI Icons & Styling** | Lucide React + Custom CSS | `lucide-react ^1.89.0`, `App.css`, `index.css` |
| **Testing & Linting** | Node.js Test Runner + `oxlint` | `node --test`, `oxlint ^1.94.0` |

---

## 5. System Architecture

TestPilot AI uses a decoupled client–server architecture where the React SPA communicates with an Express REST API over HTTP/JSON, and Express persists data to MongoDB via Mongoose.

```mermaid
flowchart LR
    User(["QA Engineer / Developer"]) --> ReactUI["React + Vite SPA\n(client/src)"]
    ReactUI -->|"HTTP/JSON via Axios\nVITE_API_URL (default :5000/api)"| ExpressAPI["Express.js API\n(server/app.js)"]

    subgraph Server["Backend (server/)"]
        ExpressAPI --> Security["helmet + cors + morgan + express.json()"]
        Security --> Health["GET /api/health"]
        Security --> Guard["requireDb Middleware"]
        Guard --> Routes["Routes & Controllers\nprojects, test-cases, bugs, executions"]
        Routes --> Models["Mongoose Models & Validators"]
    end

    Models -->|"Mongoose ODM"| MongoDB[("MongoDB\n(testpilot_ai)")]
```

---

## 6. Frontend Architecture

The frontend (`client/`) is a Vite-bundled React 19 single-page application:

- **Routing (`client/src/App.jsx`):** Uses `BrowserRouter` with a shared `Layout` wrapper and five primary routes:
  - `/` → `Dashboard.jsx` (KPI `StatCard`s, `PassRateChart`, recent test executions)
  - `/projects` → `Projects.jsx` (Project cards, search/status filter, create/edit modal, delete confirmation)
  - `/test-cases` → `TestCases.jsx` (Test case table, project/priority/status filters, execute modal)
  - `/bugs` → `BugReports.jsx` (Bug list, severity/status/project filters, inline status selector, details modal)
  - `/reports` → `ExecutionReports.jsx` (Execution summary cards, search/filter, `Export CSV`)
- **State Management (`client/src/context/TestPilotContext.jsx` & `client/src/hooks/useTestPilot.js`):** Fetches `/health` and all four entity collections in parallel, manages loading/error/toast notifications, and exposes CRUD actions to pages.
- **API Service (`client/src/services/api.js`):** Configures an Axios instance (`timeout: 8000`, `baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api'`) and normalizes API errors via `extractApiError()`.

---

## 7. Backend Architecture

The backend (`server/`) is an Express 5 ESM application:

- **Entry Point (`server/server.js`):** Loads `server/.env` via `dotenv`, calls `connectDB()`, and starts `app.listen(port)` (default `5000`).
- **App Configuration (`server/app.js`):** Registers `helmet()`, `cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' })`, `morgan('dev')` (skipped when `NODE_ENV === 'test'`), `express.json()`, route handlers, a 404 catch-all, and `errorHandler`.
- **Database Guard (`server/middleware/requireDb.js`):** Checks `isDbConnected()` (`mongoose.connection.readyState === 1`) on all database-backed routes and forwards a `503` `AppError` when disconnected.
- **Error Handling (`server/middleware/errorHandler.js`):** Maps Mongoose `ValidationError` (`400`), `CastError` (`400`), duplicate key `11000` (`409`), malformed JSON (`400`), `AppError` status codes, and unexpected errors (`500`).
- **Utilities (`server/utils/validators.js`, `server/utils/AppError.js`):** Provides `assertValidObjectId()` and `escapeRegex()` (used in controller `$or` regex search filters).

---

## 8. Database Design

Four Mongoose schemas in `server/models/` define the MongoDB collections (all use `timestamps: true` and `toJSON` transforms that expose `id` as a string and strip `_id` and `__v`):

| Model | Collection / Key Fields | Enums & Constraints |
| :--- | :--- | :--- |
| **`Project`** (`Project.js`) | `key`, `name`, `description`, `owner`, `status` | `key` unique uppercase (`/^[A-Za-z0-9-]{2,12}$/`); `status`: `Active`, `On Hold`, `Completed` |
| **`TestCase`** (`TestCase.js`) | `projectId` (ref `Project`), `title`, `description`, `priority`, `expectedResult`, `lastStatus` | `priority`: `Critical`, `High`, `Medium`, `Low`; `lastStatus`: `Passed`, `Failed`, `Blocked`, `Not Run` |
| **`TestExecution`** (`TestExecution.js`) | `testCaseId` (ref `TestCase`), `projectId` (ref `Project`), `status`, `environment`, `executedBy`, `notes`, `executedAt` | `status`: `Passed`, `Failed`, `Blocked` (required); updates parent `TestCase.lastStatus` on creation |
| **`BugReport`** (`BugReport.js`) | `projectId` (ref `Project`), `testCaseId` (optional ref `TestCase`), `title`, `severity`, `status`, `reproductionSteps` | `severity`: `Critical`, `High`, `Medium`, `Low`; `status`: `Open`, `In Progress`, `Resolved`, `Closed` |

**Database Connection (`server/config/db.js`):** Defaults `dbName` to `testpilot_ai` when `MONGODB_URI` has no path and configures Node.js `dns.setServers()` (defaulting to `1.1.1.1,1.0.0.1`) for `mongodb+srv://` SRV resolution.

---

## 9. API Integration

| Resource | Method & Path | Controller | Notes |
| :--- | :--- | :--- | :--- |
| **Health** | `GET /api/health` | Inline in `routes/health.js` | Returns `{ success, status, database, timestamp }` (`200`) |
| **Projects** | `GET`, `POST /api/projects` | `projectController` | Supports `?status=` & `?search=` filters |
| **Projects** | `GET`, `PUT`, `DELETE /api/projects/:id` | `projectController` | `DELETE` cascades to related test cases, executions, bugs |
| **Test Cases** | `GET`, `POST /api/test-cases` | `testCaseController` | Linked to `Project` via `projectId` |
| **Test Cases** | `GET`, `PUT`, `DELETE /api/test-cases/:id` | `testCaseController` | `lastStatus` updated by executions |
| **Bug Reports** | `GET`, `POST /api/bugs` | `bugController` | Linked to `Project` and optionally `TestCase` |
| **Bug Reports** | `GET`, `PUT`, `DELETE /api/bugs/:id` | `bugController` | Supports status workflow updates |
| **Executions** | `GET`, `POST /api/executions` | `executionController` | `POST` creates execution and updates `TestCase.lastStatus` |

---

## 10. Testing and Quality Assurance

- **Backend Automated Tests (`server/tests/api.test.js`):** Executed via `npm --prefix server test` (`node --test tests/*.test.js`). Covers:
  1. API health & 404/503 error handling when DB is disconnected.
  2. Mongoose model schema validation & JSON serialization (`Project`, `TestCase`, `BugReport`, `TestExecution`).
  3. MongoDB URI database name resolution (`resolveDbOptions`).
  4. Node.js DNS resolver configuration (`parseDnsServers`, `configureDns`).
- **Frontend Linting (`client/`):** Executed via `npm --prefix client run lint` (`oxlint`).
- **Frontend Production Build (`client/`):** Executed via `npm --prefix client run build` (`vite build`).

---

## 11. CodeZero Tool Overview

**CodeZero** was used as a structured, read-only engineering review and verification workflow across the TestPilot AI repository. During the documented activities (`01`–`04`), CodeZero extensions and repository inspection commands (`code0__get_repo_overview`, `list_dir`, `read_file`, `search`, `git_status`, `git_branch`, `git_log`, and CLI test/lint/build runners) were used to inspect architecture, test coverage, frontend–backend integration, and automated build/test health without modifying application source code.

---

## 12. CodeZero Activities Performed

### Activity 01 – Code Review and Architecture Inspection
- **Status:** Completed (Source: [docs/codezero-activity-01-code-review.md](codezero-activity-01-code-review.md))
- **Objective:** Perform a non-destructive code review across project structure, React frontend, Express backend, Mongoose models, error handling, security practices, and tests.
- **Tools and Files Inspected:** `code0__get_repo_overview`, `git_status`/`git_branch`/`git_log`, `list_dir`, `read_file`, `search` across `client/src/*` and `server/*`.
- **Methodology:** Read-only inspection of source files and configuration in the working tree without editing code.
- **Actual Work Performed:** Audited 7 architectural areas across `client/` and `server/`, and corrected an earlier inaccurate claim about CORS wildcarding.
- **Findings:**
  - *Confirmed Issue:* Server starts listening even if `connectDB()` returns `false` (`server/config/db.js`, `server/server.js`).
  - *Confirmed Security Concern:* CORS uses `process.env.CLIENT_URL || 'http://localhost:5173'` without an explicit allowlist or HTTPS enforcement (`server/app.js:16`). (Confirmed *not* a `*` wildcard; no hardcoded secrets found.)
  - *Potential Improvement:* Controllers rely on Mongoose schema validation rather than a centralized request validation library (Joi/Zod). Note: `escapeRegex()` is already implemented in `server/utils/validators.js`.
- **Recommendations:** Enforce DB connectivity check before `app.listen()`, configure explicit `allowedOrigins`, and add centralized payload validation.
- **Outcome:** Completed; documented in `docs/codezero-activity-01-code-review.md`.
- **Supporting Evidence:** Activity 01 markdown report (no separate screenshot).

### Activity 02 – Test Coverage Review
- **Status:** Completed (Source: [docs/codezero-activity-02-test-coverage-review.md](codezero-activity-02-test-coverage-review.md))
- **Objective:** Inspect `server/tests/api.test.js` and backend modules to map existing automated test coverage and prioritize missing test scenarios.
- **Tools and Files Inspected:** `code0__get_repo_overview`, `list_dir`, `read_file` on `server/tests/api.test.js`, `routes/*.js`, `controllers/*.js`, `models/*.js`, `middleware/*.js`, `config/db.js`, `utils/*.js`.
- **Methodology:** Static inspection of test assertions against implemented routes and controllers without modifying or adding tests.
- **Actual Work Performed:** Cataloged all 4 test suites in `api.test.js` and compared them against all CRUD endpoints, query filters, and error paths.
- **Findings:**
  - Existing suite covers `/api/health`, 503 DB-unavailable response on `/api/projects`, 404 unknown route, Mongoose `validateSync()` + `toJSON` serialization, `resolveDbOptions`, and DNS configuration.
  - Gaps: No live MongoDB integration tests for `POST`/`PUT`/`DELETE` CRUD endpoints, query filter combinations, malformed/invalid payload `400` responses, or `11000` duplicate-key `409` responses.
- **Recommendations:** Add integration tests (using a test DB or MongoDB Memory Server) for full CRUD, query filters, invalid inputs, and runtime DB disconnection.
- **Outcome:** Completed; prioritized test backlog documented in `docs/codezero-activity-02-test-coverage-review.md`.
- **Supporting Evidence:** Activity 02 markdown report.

### Activity 03 – Frontend and Backend Integration Review
- **Status:** Completed (Source: [docs/codezero-activity-03-frontend-backend-integration-review.md](codezero-activity-03-frontend-backend-integration-review.md))
- **Objective:** Trace data flow for Projects, Test Cases, Bug Reports, and Test Executions between React (`client/src/`) and Express (`server/`).
- **Tools and Files Inspected:** `read_file` on `TestPilotContext.jsx`, `useTestPilot.js`, `services/api.js`, all 5 pages, `components/*`, and `server/` routes, controllers, models, and middleware.
- **Methodology:** End-to-end static trace of Axios API calls, Express routes, Mongoose `toJSON` serialization, and UI error/loading state handling.
- **Actual Work Performed:** Verified request/response contracts across all 4 entities, `/api/health` status rendering in `Layout.jsx`/`Sidebar.jsx`, and `extractApiError()` behavior.
- **Findings:**
  - Health status, `{ success, data }` payloads, `id` serialization, and `errorHandler` JSON errors integrate cleanly.
  - *Observed Discrepancy Note:* Activity 03 report noted `executions.js` only implements `GET` and `POST` (`getExecutions`, `createExecution`), whereas `Projects`, `TestCases`, and `Bugs` implement full `GET`/`POST`/`PUT`/`DELETE`.
  - *Confirmed Issues:* Same DB-before-listen startup behavior and CORS configuration noted in Activity 01; minor key-casing normalization difference between form state and backend uppercase transform.
- **Recommendations:** Standardize response shapes (`count` consistency), align project key casing in edit forms, and tighten CORS/DB startup checks.
- **Outcome:** Completed; integration matrix documented in `docs/codezero-activity-03-frontend-backend-integration-review.md`.
- **Supporting Evidence:** Activity 03 markdown report + runtime UI screenshots in `docs/screenshots/`.

### Activity 04 – Automated Quality Verification
- **Status:** Completed (Source: [docs/codezero-activity-04-quality-verification.md](codezero-activity-04-quality-verification.md))
- **Objective:** Execute backend tests, frontend lint, and frontend production build from the repository root and record exact outputs.
- **Tools and Files Inspected:** `npm --prefix server test`, `npm --prefix client run lint`, `npm --prefix client run build`.
- **Methodology:** Direct command execution without modifying source code or tests.
- **Actual Work Performed:** Ran all 3 verification commands and recorded exit codes, counts, timings, and warnings.
- **Findings:** All 3 commands exited with code `0` (details in Section 14). Mongoose printed a deprecation warning for `Document.prototype.validateSync()` in Mongoose 9 (non-fatal).
- **Recommendations:** Migrate `validateSync()` calls in `server/tests/api.test.js` to `validate()` before upgrading to Mongoose 10.
- **Outcome:** Completed; verified clean test, lint, and build status.
- **Supporting Evidence:** Command outputs recorded in `docs/codezero-activity-04-quality-verification.md` and re-verified during repository setup.

### Activity 05 – Security and Configuration Review
- **Status:** **Incomplete / Not Verified (No Report or Evidence Present in `docs/`)**
- **Objective:** Dedicated security and configuration review of environment handling, `.gitignore`, CORS/headers, and dependency/secret hygiene.
- **Current State:** No `docs/codezero-activity-05-*.md` report or dedicated security-scan/penetration-test output exists in the repository.
- **Important Note:** Security observations referenced in Activities 01–03 were limited to static code review of `server/app.js` (`helmet`, `cors`), `server/config/db.js`, and `.gitignore` / `server/.env.example`. **No automated vulnerability scan, DAST, or penetration test was performed or evidenced.** Activity 05 remains unverified until a dedicated, corrected report and supporting evidence are added.

---

## 13. Findings and Improvements

| ID | Category | Finding | Verification Status |
| :--- | :--- | :--- | :--- |
| F-01 | Reliability | `startServer()` calls `app.listen()` even if `connectDB()` returns `false` | Confirmed in `server/server.js` & `server/config/db.js` |
| F-02 | Security | `cors({ origin: process.env.CLIENT_URL \|\| 'http://localhost:5173' })` lacks explicit allowlist array | Confirmed in `server/app.js:16` |
| F-03 | Testing | `server/tests/api.test.js` does not test live DB CRUD, query filters, or `400`/`409` error paths | Confirmed in `server/tests/api.test.js` |
| F-04 | Maintainability | Mongoose 9 deprecation warning for `validateSync()` in `api.test.js` | Observed in `npm --prefix server test` output |
| F-05 | Validation | Controllers rely on Mongoose schema validation rather than a dedicated schema library (e.g., Zod/Joi) | Potential improvement |

---

## 14. Verification Results

The following automated checks were executed and observed to pass with exit code `0`:

| Check | Command | Result |
| :--- | :--- | :--- |
| **Backend Tests** | `npm --prefix server test` | **13 passed, 0 failed, 0 skipped** across **4 suites** (`node --test tests/*.test.js`) |
| **Frontend Lint** | `npm --prefix client run lint` | **0 warnings, 0 errors** across **20 files** (`oxlint`) |
| **Frontend Build** | `npm --prefix client run build` | **Succeeded** — `2293` modules transformed (`dist/index.html`, CSS, JS bundle) |

---

## 15. Screenshots and Evidence

Seven runtime UI screenshots are stored in `docs/screenshots/` and verified in the repository:

| Screenshot | Route / View | Evidence Shown |
| :--- | :--- | :--- |
| ![Dashboard](screenshots/dashboard.png) | `/` (`Dashboard.jsx`) | Quality Overview KPIs, 100% pass-rate chart, recent executions, `MongoDB Connected` status |
| ![Projects](screenshots/projects.png) | `/projects` (`Projects.jsx`) | `TestPilot Demo` (`TPD`) project card persisted in MongoDB Atlas |
| ![Edit Project](screenshots/edit-project-modal.png) | `/projects` Modal | Edit Project modal for `TPD` (`Active`, `Platform QA`) |
| ![Execute Test Case](screenshots/execute-test-case.png) | `/test-cases` Modal | Execute Test Case modal (`Passed` / `Failed` / `Blocked`, `Staging`, `QA Engineer`) |
| ![Bug Reports](screenshots/bug-reports.png) | `/bugs` (`BugReports.jsx`) | Bug list with linked test case and status updated to `In Progress` |
| ![Bug Details](screenshots/bug-report-details.png) | `/bugs` Modal | Bug Report Details modal showing `High` severity, `Resolved` status, reproduction steps |
| ![Execution Reports](screenshots/execution-reports.png) | `/reports` (`ExecutionReports.jsx`) | Execution history table, summary cards, filters, and `Export CSV` button |

**Missing Evidence Identified:**
- No screenshots of the CodeZero IDE extension/tool panels are present in `docs/screenshots/`.
- No report or evidence exists for **Activity 05 (Security and Configuration Review)**.

---

## 16. Challenges Faced and Solutions

1. **MongoDB Atlas SRV DNS Resolution on Local Networks:** Node.js `mongodb+srv://` lookups can fail on restrictive local DNS resolvers. *Solution:* `server/config/db.js` configures `dns.setServers()` via `DNS_SERVERS` (defaulting to Cloudflare `1.1.1.1,1.0.0.1`) and validates IP entries safely.
2. **Graceful Behavior Without a Database Connection:** Running the API or tests without `MONGODB_URI` configured could crash routes unexpectedly. *Solution:* `requireDb` middleware returns structured `503` JSON responses while `/api/health` remains available (`200`) with `database: "disconnected"`.
3. **Resolving Inaccurate Prior Review Notes:** Initial review notes suggested a CORS `*` wildcard and unescaped regex filters. *Solution:* Direct inspection of `server/app.js` and `server/utils/validators.js` verified that `CLIENT_URL` fallback is not a wildcard and `escapeRegex()` is already implemented.

---

## 17. Conclusion

**TestPilot AI** is a functional, well-structured MERN stack QA management platform with clean separation between its React/Vite frontend, Express REST API, and Mongoose/MongoDB data layer. Core project, test case, execution, bug tracking, dashboard, and CSV export workflows are implemented and verified by automated backend tests (`13/13` passing), `oxlint` (`0` errors/warnings), and Vite production builds. CodeZero Activities `01` through `04` are documented with verifiable findings, while Activity `05` remains explicitly marked incomplete pending a dedicated report and evidence.

---

## 18. Future Enhancements

- Complete and document **Activity 05 – Security and Configuration Review** with verifiable evidence.
- Implement **AI-Assisted Test Case Generation** and **AI Bug Triage / Failure Summarization**.
- Add **Authentication & Role-Based Access Control (RBAC)** for QA leads, testers, and developers.
- Expand `server/tests/api.test.js` with live/in-memory MongoDB CRUD and error-path integration tests, and replace deprecated `validateSync()` calls with `validate()`.
- Enforce mandatory DB connection verification before `app.listen()` in `server/server.js`.
