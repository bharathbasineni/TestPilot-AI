# TestPilot AI

**TestPilot AI** is an AI-Assisted Software Testing, Bug Tracking, and Quality Management Platform built on the MERN stack (**MongoDB, Express.js, React, Node.js**).

> **Note on AI Capabilities:** The core QA, test management, execution tracking, bug reporting, and analytics workflows are **fully implemented** and backed by MongoDB persistence. AI-assisted capabilities (such as automated test case generation and intelligent failure/bug triage) are **planned future enhancements** and are not yet integrated into the runtime application.

Repository: https://github.com/bharathbasineni/TestPilot-AI

---

## 1. Project Overview

Software teams often manage test cases, execution logs, and defect reports across disconnected spreadsheets, issue trackers, and ad-hoc documents. This fragmentation makes it difficult to track pass rates, trace bugs back to failing test cases, and assess release readiness.

**TestPilot AI** centralizes the software quality lifecycle in a single full-stack web application:

- Organize QA initiatives into structured **Projects** with unique keys and statuses.
- Author and maintain **Test Cases** with priorities, descriptions, and expected results.
- Record **Test Executions** (`Passed`, `Failed`, `Blocked`) with environment, executor, and notes.
- Log and triage **Bug Reports** linked to projects and test cases across their resolution lifecycle.
- Monitor real-time quality metrics on an interactive **Dashboard** and export **Execution Reports** to CSV.

---

## 2. Features

- **Dashboard with Quality Metrics:** Displays summary KPIs (total projects, test cases, executions, open bugs, overall pass rate), a visual pass-rate breakdown chart (`PassRateChart`), recent execution activity, and live API/database health status.
- **Project Management (CRUD):** Create, view, edit, and delete QA projects with unique project keys (`2–12` alphanumeric/hyphen characters), owners, descriptions, and statuses (`Active`, `On Hold`, `Completed`).
- **Test Case Management:** Create, view, edit, and delete test cases associated with projects, including priority levels (`Critical`, `High`, `Medium`, `Low`), expected results, and automatically updated `lastStatus` (`Not Run`, `Passed`, `Failed`, `Blocked`).
- **Test Execution Tracking:** Execute test cases and record `Passed`, `Failed`, or `Blocked` outcomes along with execution environment (e.g., `Staging`), executor name, timestamp, and notes.
- **Bug Reporting & Status Management:** Create, update, and delete bug reports linked to a project (and optionally a specific test case), with severity (`Critical`, `High`, `Medium`, `Low`), reproduction steps, and workflow statuses (`Open`, `In Progress`, `Resolved`, `Closed`).
- **Execution History & Reports:** View chronological execution logs across projects and test cases with status summaries.
- **Search, Filters & CSV Export:** Search and filter test cases, bugs, and execution records by keyword, project, status, or severity/priority, and export filtered execution reports directly to `.csv`.
- **MongoDB Persistence:** Full CRUD persistence via Mongoose schemas with validation, normalized JSON `id` serialization, and graceful `503 Service Unavailable` handling when the database is disconnected.

---

## 3. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Database** | MongoDB (Atlas or local), Mongoose ODM (`^9.13.3`) |
| **Backend** | Node.js, Express.js (`^5.3.0`), `cors`, `helmet`, `morgan`, `dotenv` |
| **Frontend** | React (`^19.3.1`), Vite (`^8.4.0`), React Router DOM (`^7.18.7`) |
| **HTTP Client** | Axios (`^1.22.0`) |
| **UI & Styling** | Custom CSS (`App.css`, `index.css`), Lucide React (`^1.89.0`) |
| **Testing & Linting** | Node.js built-in test runner (`node --test`), `oxlint` (`^1.94.0`) |

---

## 4. Architecture

TestPilot AI follows a decoupled client–server architecture:

1. **Frontend (`client/`):** A React + Vite single-page application using `TestPilotContext` and `client/src/services/api.js` (Axios) to communicate with the backend REST API over HTTP/JSON (`VITE_API_URL`, defaulting to `http://localhost:5000/api`).
2. **Backend (`server/`):** An Express.js REST API (`server/app.js`, `server/server.js`) secured with `helmet` and `cors`, using modular routers, controllers, validation helpers, `requireDb` middleware, and a centralized error handler.
3. **Database (MongoDB):** Persists `Project`, `TestCase`, `TestExecution`, and `BugReport` documents via Mongoose models (`server/models/`).

```mermaid
flowchart LR
    User(["QA Engineer / Developer"]) --> ReactUI["React + Vite Frontend\n(client/src)"]
    ReactUI -->|"HTTP / JSON (Axios)\nhttp://localhost:5000/api"| ExpressAPI["Express.js REST API\n(server/app.js)"]

    subgraph Backend["Backend Layers (server/)"]
        ExpressAPI --> Middleware["Security & Middleware\nhelmet, cors, morgan, requireDb"]
        Middleware --> Routes["Routes & Controllers\nhealth, projects, test-cases, bugs, executions"]
        Routes --> Models["Mongoose Models & Validators\nProject, TestCase, TestExecution, BugReport"]
    end

    Models -->|"Mongoose ODM"| MongoDB[("MongoDB Database\ntestpilot_ai")]
```

---

## Application Workflow

TestPilot AI supports an end-to-end QA and defect management workflow:

```mermaid
flowchart LR
    A["1. Create Project\n(/projects)"] --> B["2. Author Test Cases\n(/test-cases)"]
    B --> C["3. Execute Test Case\n(Passed / Failed / Blocked)"]
    C -->|"Failed or Blocked"| D["4. Report & Triage Bug\n(Open -> In Progress -> Resolved -> Closed)"]
    C -->|"Passed / All Runs"| E["5. Audit Execution Reports\n(/reports & CSV Export)"]
    D --> F["6. Monitor Quality Dashboard\n(Pass Rate & Open Bugs)"]
    E --> F
```

1. **Create & Manage Projects:** Define a project with a unique key (e.g., `TPD`), owner/squad, description, and status (`Active`, `On Hold`, `Completed`).
2. **Author Test Cases:** Add test cases under a project with priority (`Critical`, `High`, `Medium`, `Low`), description, and expected result.
3. **Execute Test Cases:** Run a test case and record `Passed`, `Failed`, or `Blocked` along with environment (e.g., `Staging`), executor, and notes. The test case's `lastStatus` updates automatically.
4. **Report & Track Bugs:** Log defects linked to a project and optionally to a specific test case, including reproduction steps and severity, then transition status through `Open`, `In Progress`, `Resolved`, and `Closed`.
5. **Audit Reports & Export CSV:** Filter execution history by project, result, or search query and export reports to `.csv`.
6. **Monitor Quality Overview:** Track live project counts, pass-rate percentage, recent test executions, and open bugs from the Dashboard.

---

## Screenshots

### Quality Overview Dashboard
![Quality Overview Dashboard](docs/screenshots/dashboard.png)

### Projects & Edit Project Modal
![Projects Page](docs/screenshots/projects.png)

![Edit Project Modal](docs/screenshots/edit-project-modal.png)

### Execute Test Case
![Execute Test Case Modal](docs/screenshots/execute-test-case.png)

### Bug Reports & Bug Details
![Bug Reports Page](docs/screenshots/bug-reports.png)

![Bug Report Details Modal](docs/screenshots/bug-report-details.png)

### Test Execution Reports & CSV Export
![Test Execution Reports](docs/screenshots/execution-reports.png)

---

## 5. Project Structure

```text
TestPilot-AI/
├── .gitignore
├── README.md
├── docs/
│   ├── CODEZERO-ACTIVITY-REPORT.md
│   ├── codezero-activity-01-code-review.md
│   ├── codezero-activity-02-test-coverage-review.md
│   ├── codezero-activity-03-frontend-backend-integration-review.md
│   ├── codezero-activity-04-quality-verification.md
│   └── screenshots/
│       ├── bug-report-details.png
│       ├── bug-reports.png
│       ├── dashboard.png
│       ├── edit-project-modal.png
│       ├── execute-test-case.png
│       ├── execution-reports.png
│       └── projects.png
├── client/
│   ├── .gitignore
│   ├── .oxlintrc.json
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   ├── public/
│   │   ├── favicon.svg
│   │   └── icons.svg
│   └── src/
│       ├── App.css
│       ├── App.jsx
│       ├── index.css
│       ├── main.jsx
│       ├── assets/
│       ├── components/
│       │   ├── ConfirmDialog.jsx
│       │   ├── EmptyState.jsx
│       │   ├── Layout.jsx
│       │   ├── Modal.jsx
│       │   ├── PassRateChart.jsx
│       │   ├── Sidebar.jsx
│       │   ├── StatCard.jsx
│       │   └── StatusBadge.jsx
│       ├── context/
│       │   └── TestPilotContext.jsx
│       ├── data/
│       │   └── demoData.js
│       ├── hooks/
│       │   └── useTestPilot.js
│       ├── pages/
│       │   ├── BugReports.jsx
│       │   ├── Dashboard.jsx
│       │   ├── ExecutionReports.jsx
│       │   ├── Projects.jsx
│       │   └── TestCases.jsx
│       └── services/
│           └── api.js
└── server/
    ├── .env.example
    ├── app.js
    ├── package.json
    ├── package-lock.json
    ├── server.js
    ├── config/
    │   └── db.js
    ├── controllers/
    │   ├── bugController.js
    │   ├── executionController.js
    │   ├── projectController.js
    │   └── testCaseController.js
    ├── middleware/
    │   ├── errorHandler.js
    │   └── requireDb.js
    ├── models/
    │   ├── BugReport.js
    │   ├── Project.js
    │   ├── TestCase.js
    │   └── TestExecution.js
    ├── routes/
    │   ├── bugs.js
    │   ├── executions.js
    │   ├── health.js
    │   ├── projects.js
    │   └── testCases.js
    ├── services/
    ├── tests/
    │   └── api.test.js
    └── utils/
        ├── AppError.js
        └── validators.js
```

---

## 6. Installation and Setup

### Prerequisites

- **Node.js** (v18+ recommended, with `npm`)
- **MongoDB** (a MongoDB Atlas cluster URI or a local MongoDB instance)
- **Git**

### 1. Clone the Repository

```sh
git clone https://github.com/bharathbasineni/TestPilot-AI.git
cd TestPilot-AI
```

### 2. Install Dependencies

Install dependencies for both the backend and frontend:

```sh
npm --prefix server install
npm --prefix client install
```

### 3. Configure Environment Variables & MongoDB

Create `server/.env` from `server/.env.example`:

```sh
cp server/.env.example server/.env
```

Update `server/.env` with your MongoDB connection string:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
CLIENT_URL=http://localhost:5173
NODE_ENV=development
# Optional comma-separated DNS server IPs for Node.js SRV resolution (defaults to Cloudflare DNS)
DNS_SERVERS=1.1.1.1,1.0.0.1
```

**MongoDB Configuration Notes (`server/config/db.js`):**
- `MONGODB_URI` is required for all database-backed routes (`/api/projects`, `/api/test-cases`, `/api/bugs`, `/api/executions`). If omitted or left as a placeholder, the server still starts, `/api/health` reports `database: "disconnected"`, and database-backed routes return `503 Service Unavailable`.
- If `MONGODB_URI` does not specify a database path, Mongoose defaults `dbName` to `testpilot_ai`.
- `DNS_SERVERS` configures Node.js `dns.setServers()` (defaulting to `1.1.1.1,1.0.0.1`) to ensure reliable `mongodb+srv://` SRV record resolution.

*(Optional)* If the backend runs on a non-default URL, set `VITE_API_URL` in `client/.env` (defaults to `http://localhost:5000/api`).

### 4. Run the Application (Separate Terminals)

**Terminal 1 — Start the Backend:**

```sh
npm --prefix server run dev
```

The Express API listens on `http://localhost:5000` (or `PORT` from `server/.env`).

**Terminal 2 — Start the Frontend:**

```sh
npm --prefix client run dev
```

The Vite dev server runs on `http://localhost:5173`.

---

## 7. API Documentation

All API routes are mounted under `/api`. Database-backed routes require an active MongoDB connection (`requireDb` middleware) and return `503` if disconnected.

### Health

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Returns API status (`ok`), `database` (`connected` \| `disconnected`), and `timestamp`. |

### Projects

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/projects` | List all projects. |
| `POST` | `/api/projects` | Create a new project (`key`, `name`, `description`, optional `owner`, `status`). |
| `GET` | `/api/projects/:id` | Get a single project by ID. |
| `PUT` | `/api/projects/:id` | Update a project by ID. |
| `DELETE` | `/api/projects/:id` | Delete a project by ID. |

### Test Cases

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/test-cases` | List all test cases. |
| `POST` | `/api/test-cases` | Create a test case (`projectId`, `title`, `description`, `expectedResult`, optional `priority`, `lastStatus`). |
| `GET` | `/api/test-cases/:id` | Get a single test case by ID. |
| `PUT` | `/api/test-cases/:id` | Update a test case by ID. |
| `DELETE` | `/api/test-cases/:id` | Delete a test case by ID. |

### Bug Reports

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/bugs` | List all bug reports. |
| `POST` | `/api/bugs` | Create a bug report (`projectId`, `title`, `reproductionSteps`, optional `testCaseId`, `severity`, `status`). |
| `GET` | `/api/bugs/:id` | Get a single bug report by ID. |
| `PUT` | `/api/bugs/:id` | Update a bug report (e.g., status or severity) by ID. |
| `DELETE` | `/api/bugs/:id` | Delete a bug report by ID. |

### Test Executions

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/executions` | List all test execution records. |
| `POST` | `/api/executions` | Record a test execution (`testCaseId`, `projectId`, `status`: `Passed` \| `Failed` \| `Blocked`, optional `environment`, `executedBy`, `notes`, `executedAt`). |

---

## 8. Testing

### Backend Automated Tests

Run the backend test suite using Node.js's built-in test runner:

```sh
npm --prefix server test
```

The test suite (`server/tests/api.test.js`) covers health & 404/503 error handling, Mongoose schema validation and JSON serialization, MongoDB database name resolution, and Node.js DNS resolver configuration.

### Frontend Lint and Production Build

Run the linter (`oxlint`) and Vite production build:

```sh
npm --prefix client run lint
npm --prefix client run build
```

---

## 9. Security

- **Environment Variables:** Sensitive configuration such as `MONGODB_URI`, `PORT`, and `CLIENT_URL` is stored locally in `server/.env`, while `server/.env.example` contains only safe placeholder values.
- **`.gitignore` Protection:** The root `.gitignore` explicitly excludes `.env`, `.env.*`, `server/.env`, `node_modules/`, build outputs (`dist/`, `build/`, `client/dist/`), coverage, and log/temporary files (`*.log`, `logs/`, `tmp/`, `temp/`, `*.tmp`).
- **No Committed Credentials:** Database connection strings, passwords, and API keys must never be committed to version control because Git history is public and persistent; exposing `MONGODB_URI` would grant unauthorized read/write access to the database.
- **HTTP Security Headers & CORS:** The Express backend applies `helmet` for standard security headers and restricts `cors` to the configured `CLIENT_URL` origin.

---

## 10. Future Improvements

The following features are **not yet implemented** and represent planned enhancements:

- **AI-Assisted Test Case Generation:** Generate structured test cases and edge-case scenarios from feature descriptions or user stories using an LLM integration.
- **AI Bug Triage & Root-Cause Summarization:** Suggest bug severity, duplicate detection, and potential root causes from failed execution notes and reproduction steps.
- **Authentication & Role-Based Access Control (RBAC):** User accounts, JWT/session authentication, and role permissions (Admin, QA Lead, Tester, Developer).
- **Pagination & Server-Side Filtering:** Cursor or page-based pagination and query-level filtering on large datasets.
- **CI/CD Webhook Integration:** Ingest automated test results directly from GitHub Actions or CI pipelines.

---

## Documentation & CodeZero Reports

- [Comprehensive Technical & CodeZero Activity Report](docs/CODEZERO-ACTIVITY-REPORT.md)
- [Activity 01 – Code Review](docs/codezero-activity-01-code-review.md)
- [Activity 02 – Test Coverage Review](docs/codezero-activity-02-test-coverage-review.md)
- [Activity 03 – Frontend-Backend Integration Review](docs/codezero-activity-03-frontend-backend-integration-review.md)
- [Activity 04 – Automated Quality Verification](docs/codezero-activity-04-quality-verification.md)
