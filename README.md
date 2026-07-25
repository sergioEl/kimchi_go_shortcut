# go/ — Internal URL Shortcut Service

A tiny internal URL shortcut service. Create shortcuts like `go/design-system` that redirect anywhere.

## Run

```bash
npm install
npm run dev
```

Open http://localhost:3000


## Architecture

The application is split into three core modules for maintainability:

* **`src/server.ts`**: Handles Express routing, observability middleware, and global error handling.
* **`src/store.ts`**: Encapsulates the data layer (currently an in-memory `Map`) for easy swapping to a database later.
* **`src/view.ts`**: Manages the HTML template and client-side vanilla JavaScript.

## Usage

### Web UI

* **View & Search shortcuts:** `GET /`
* **Visit shortcut:** `GET /foo` → 301 redirect

### JSON API

* **List all shortcuts:** `GET /api/shortcuts`
* **Create shortcut:** `POST /api/shortcuts`

```json
// Request Body
{
  "name": "foo",
  "url": "https://example.com"
}

```

*(Seeded by default with `go/design-system`, `go/oncall`, and `go/payroll`)*

---

## Assumptions Made

- Internal Use Only: This application is intended to run on a trusted internal company network. Therefore, strict rate limiting, user authentication, and advanced abuse-prevention mechanisms are not required for this iteration.

- Basic Link Structure: Shortcut names will be relatively simple, so enforcing a lowercase alphanumeric (with hyphens) naming convention covers the vast majority of use cases.

- Volatile Data is Acceptable for Proof of Concept: For the initial implementation, having shortcuts disappear when the server restarts is acceptable to quickly demonstrate the core functionality.

## Tradeoffs Intentionally Chosen
- In-Memory Storage over Database:
I used a JavaScript Map to store shortcuts instead of a persistent database (like PostgreSQL, SQLite, or Redis).

  - Tradeoff: Extremely fast to implement and highly performant, but data is lost on server restart.

- Server-Side Rendered HTML over SPA Framework:
I used a simple string template function (renderPage) directly inside the Express server instead of setting up a React or Vue frontend.

  - Tradeoff: Results in a highly lightweight service with no frontend build steps, but scales poorly if the UI needs to become highly interactive or complex.

- Lack of Authentication/Authorization:
Anyone with access to the service can view or create shortcuts.

  - Tradeoff: Reduces friction for adoption and simplifies the codebase, but creates a risk of users overwriting each other's shortcuts (though currently prevented by the 409 conflict check) or cluttering the system.

## If I Had Another Day, What Would I Improve?
1. Data Persistence: Swap the in-memory Map for a lightweight database like SQLite or Redis so shortcuts survive deployments and server restarts.

2. Edit and Delete Functionality: Add endpoints (e.g., PUT /:name and DELETE /:name) and UI buttons to allow users to manage existing shortcuts, not just create them.

3. Usage Analytics: Track basic telemetry, such as click counts (GET /:name hits) and last-accessed timestamps, to help identify and prune stale shortcuts later on.

4. Testing: Implement automated testing (unit tests for the regex validation and integration tests using Jest and Supertest for the API endpoints).

5. Dockerization: Create a Dockerfile and docker-compose.yml to make the application easily deployable in containerized environments.
