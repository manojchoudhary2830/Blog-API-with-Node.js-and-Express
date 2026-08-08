# DevBlog API - Node.js & Express Capstone

A submission-ready RESTful API for a blogging platform. The project demonstrates server-side JavaScript, event-driven request handling, Express routing, middleware pipelines, JWT authentication, validation, logging, testing, API documentation and cloud deployment.

![Automated API test evidence](docs/screenshots/test-evidence.png)

## Project objectives

- Build a modular Express server with a professional folder structure.
- Implement authenticated CRUD operations for blog posts and comments.
- Use JWT tokens and hashed passwords for a simulated user account flow.
- Validate every untrusted request and return predictable JSON errors.
- Provide interactive Swagger documentation and a runnable Postman collection.
- Verify the API through integration tests and prepare it for Render or Railway.

## Main features

- User registration, login and current-user profile
- Password hashing with `bcryptjs`
- Signed JWT Bearer authentication
- Post create, read, update and delete operations
- Draft/published visibility and author ownership protection
- Comment create, list, update and delete operations
- Search, sorting and pagination for posts
- `express-validator` request validation
- Centralized 400/401/403/404/409/422/500 error responses
- Request IDs, Morgan logging and health monitoring
- Helmet security headers, CORS and rate limiting
- Swagger UI at `/api/docs` and OpenAPI JSON at `/api/docs.json`
- Postman collection with automatically captured token and resource IDs
- 18 automated integration tests with coverage thresholds
- Render blueprint, Railway configuration and GitHub Actions CI

## Technology stack

| Area | Technology |
|---|---|
| Runtime | Node.js 20+ |
| Framework | Express 5 |
| Authentication | JSON Web Token, bcryptjs |
| Validation | express-validator |
| Security | Helmet, CORS, express-rate-limit |
| Logging | Morgan and request IDs |
| Documentation | OpenAPI 3.0, Swagger UI, Postman |
| Testing | Jest and Supertest |
| Development | Nodemon and ESLint |
| Deployment | Render or Railway |

## Quick start

### 1. Prerequisites

- Node.js 20 or newer
- npm 10 or newer
- Git
- Postman is optional because Swagger UI is included

### 2. Install and configure

```bash
git clone <your-github-repository-url>
cd DevBlog-Node-Express-API
npm install
```

Create the local environment file.

Windows Command Prompt:

```bat
copy .env.example .env
```

PowerShell, macOS or Linux:

```bash
cp .env.example .env
```

Open `.env` and replace `JWT_SECRET` with a long random value of at least 32 characters.

### 3. Run the API

Development mode with automatic restart:

```bash
npm run dev
```

Production mode:

```bash
npm start
```

Open:

- API discovery: `http://localhost:3000/`
- Health check: `http://localhost:3000/api/health`
- Swagger UI: `http://localhost:3000/api/docs`

## Environment variables

| Variable | Required | Default | Purpose |
|---|---:|---|---|
| `NODE_ENV` | No | `development` | Runtime mode |
| `PORT` | No | `3000` | HTTP listening port |
| `JWT_SECRET` | Yes in production | Development-only fallback | Signs and verifies tokens |
| `JWT_EXPIRES_IN` | No | `7d` | Token lifetime |
| `CORS_ORIGIN` | No | `*` | Allowed origin or comma-separated origins |
| `RATE_LIMIT_WINDOW_MS` | No | `900000` | Rate-limit window in milliseconds |
| `RATE_LIMIT_MAX` | No | `200` | General requests per window |
| `AUTH_RATE_LIMIT_MAX` | No | `20` | Authentication requests per window |

Never commit the `.env` file. The repository includes only `.env.example`.

## API endpoints

| Method | Endpoint | Authentication | Purpose |
|---|---|---:|---|
| GET | `/` | No | API discovery |
| GET | `/api/health` | No | Health check |
| GET | `/api/docs` | No | Interactive Swagger UI |
| POST | `/api/auth/register` | No | Register and receive a token |
| POST | `/api/auth/login` | No | Log in and receive a token |
| GET | `/api/auth/me` | Yes | Return current user |
| GET | `/api/posts` | Optional | List visible posts |
| POST | `/api/posts` | Yes | Create a post |
| GET | `/api/posts/:id` | Optional | Get one visible post and comments |
| PUT | `/api/posts/:id` | Yes, owner | Update a post |
| DELETE | `/api/posts/:id` | Yes, owner | Delete a post and its comments |
| GET | `/api/posts/:postId/comments` | Optional | List comments for a visible post |
| POST | `/api/posts/:postId/comments` | Yes | Add a comment |
| PUT | `/api/comments/:id` | Yes, owner | Update a comment |
| DELETE | `/api/comments/:id` | Yes, owner | Delete a comment |

Full payloads, query parameters and examples are in [API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md).

## Authentication workflow

1. Send name, email and password to `POST /api/auth/register`.
2. The server validates the body and hashes the password with bcrypt.
3. The API returns a signed JWT token.
4. Send protected requests with `Authorization: Bearer <token>`.
5. Authentication middleware verifies the token and attaches the user to the request.
6. Controllers enforce author ownership before update or delete operations.

Example protected request:

```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:3000/api/auth/me
```

## Component architecture and data flow

```mermaid
flowchart TD
    A[API Client] --> B[Express App]
    B --> C[Security and Logging]
    C --> D[Route and Validation]
    D --> E[Authentication]
    E --> F[Controller]
    F --> G[In-memory Store]
    F --> H[JSON Response]
    D --> I[Central Error Handler]
    I --> H
```

The application follows separation of concerns. Routes map HTTP operations, validators reject malformed input, middleware handles cross-cutting behavior, controllers apply business rules, and the store isolates data access.

## Project structure

```text
DevBlog-Node-Express-API/
|-- server.js
|-- package.json
|-- package-lock.json
|-- .env.example
|-- postman-collection.json
|-- render.yaml
|-- railway.json
|-- README.md
|-- src/
|   |-- app.js
|   |-- config/env.js
|   |-- controllers/
|   |   |-- authController.js
|   |   |-- postController.js
|   |   `-- commentController.js
|   |-- data/store.js
|   |-- docs/openapi.js
|   |-- middleware/
|   |   |-- auth.js
|   |   |-- errorHandler.js
|   |   |-- notFound.js
|   |   |-- requestLogger.js
|   |   `-- validateRequest.js
|   |-- routes/
|   |   |-- authRoutes.js
|   |   |-- postRoutes.js
|   |   `-- commentRoutes.js
|   |-- utils/
|   |-- validators/
|-- tests/
|-- docs/
`-- .github/workflows/ci.yml
```

This includes every structure item requested by the assignment. Additional files separate authentication, comments, validation, configuration and automated deployment checks.

## Error-response contract

Every operational failure uses the same shape:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed.",
    "details": [
      {
        "field": "title",
        "message": "Title must contain 3 to 160 characters.",
        "value": "No"
      }
    ]
  },
  "requestId": "95d7fe40-5e7e-4bb4-a144-c1dfe0272cf9"
}
```

| Status | Meaning |
|---:|---|
| 200 | Read or update succeeded |
| 201 | Resource created |
| 204 | Resource deleted; no response body |
| 400 | Invalid JSON |
| 401 | Missing, invalid or expired token |
| 403 | Authenticated user does not own the resource |
| 404 | Route or resource not found |
| 409 | Email already registered |
| 422 | Request validation failed |
| 429 | Rate limit exceeded |
| 500 | Unexpected server error |

## Testing and quality checks

Run all checks:

```bash
npm run check
```

Individual commands:

```bash
npm run lint
npm test
npm run test:coverage
```

Verified result included with this submission:

- 4 passing test suites
- 18 passing integration tests
- 91.43% statement coverage
- 96.57% line coverage
- Authentication, authorization, validation, CRUD, 404 and invalid JSON scenarios

![Health and API response evidence](docs/screenshots/api-evidence.png)

## Postman execution

1. Open Postman and select **Import**.
2. Import `postman-collection.json`.
3. Keep `baseUrl` as `http://localhost:3000` for local testing.
4. Run folders in numeric order.
5. Registration saves `token`; post creation saves `postId`; comment creation saves `commentId`.
6. Run **Delete Post** last because deleting a post also deletes its comments.

## Seven-day execution plan

| Day | Work completed | Evidence |
|---:|---|---|
| 1 | Node/npm setup, architecture and environment configuration | `package.json`, `.env.example`, folder structure |
| 2 | Express app, routes and middleware pipeline | `src/app.js`, route modules, health endpoint |
| 3 | Post and comment CRUD | controllers, validators and store |
| 4 | Registration, login, JWT and ownership rules | auth controller and middleware |
| 5 | Validation, custom errors, security and logging | middleware, validators, request IDs |
| 6 | OpenAPI/Swagger and Postman documentation | `/api/docs`, collection and API guide |
| 7 | Jest/Supertest verification and cloud configuration | tests, coverage, CI, Render/Railway files |

## Deployment

### Render

1. Push the project to GitHub with `package.json` at the repository root.
2. In Render, choose **New + → Blueprint** and connect the repository.
3. Render detects `render.yaml` and configures build, start and health-check settings.
4. Confirm that `JWT_SECRET` is generated or provide a secure value.
5. Deploy and open `/api/health`, then `/api/docs` on the assigned URL.

Manual Render settings:

| Setting | Value |
|---|---|
| Runtime | Node |
| Build command | `npm ci` |
| Start command | `npm start` |
| Health check | `/api/health` |

### Railway

1. Create a project from the GitHub repository.
2. Railway detects `railway.json` and the Node application.
3. Add `NODE_ENV=production` and a secure `JWT_SECRET` variable.
4. Generate a public domain and verify `/api/health`.

Both platforms inject `PORT`; the application reads it automatically.

## Performance and security decisions

- Express receives a 1 MB body limit to reduce oversized-request risk.
- Password hashing uses a cost factor of 12.
- Rate limits are stricter for authentication routes.
- Duplicate tags are normalized before storage.
- List operations paginate to a maximum of 50 records per response.
- Request IDs link client errors to server logs.
- Error stacks are exposed only in development.
- Graceful SIGINT/SIGTERM handling supports managed hosting shutdowns.

## Current data-layer scope

The assignment did not require a database, so this version uses an isolated in-memory store with two seed posts. Data resets when the process restarts. This keeps installation simple for evaluation while preserving a clear repository boundary. For production persistence, replace `src/data/store.js` with MongoDB/Mongoose or PostgreSQL/Prisma; routes and controllers can remain largely unchanged.

## Submission checklist

- [x] Express server and professional project structure
- [x] Posts CRUD
- [x] Comments CRUD
- [x] JWT registration and login
- [x] Request validation
- [x] Central error handling and logging
- [x] Swagger/OpenAPI documentation
- [x] Postman collection
- [x] Tests and coverage evidence
- [x] Render and Railway deployment configuration
- [x] GitHub Actions CI
- [x] No personal or student information

See [SUBMISSION_CHECKLIST.md](docs/SUBMISSION_CHECKLIST.md) for mentor handoff and GitHub steps.

## License

MIT License. This project is intended for education, internship evaluation and portfolio demonstration.
