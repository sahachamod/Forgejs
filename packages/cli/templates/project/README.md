# __APP_NAME__

Built with **ForgeJS** - a Fastify API and a React + Tailwind frontend, organized by domain concern instead of by file type.

## Structure

```
apps/
  api/
    src/
      app/
        Http/
          Controllers/
            Api/V1/      Versioned API controllers (forgejs make:controller)
            Auth/        AuthController, when an auth strategy is enabled
          Middleware/     forgejs make:middleware, AuthMiddleware
          Requests/        Request validation (one class per endpoint)
          Resources/        Response shaping/transformers
        Models/            forgejs make:model - SQL models extend Model (hasMany/belongsTo/hasOne), or Mongoose, depending on your DB driver
          AuditLog.ts        present when auth is enabled - backs AuditLogger, driver-aware (SQL table, Mongo collection, or a file)
        Services/           forgejs make:service - plus the built-in Mailer, Storage, Gate, PasswordHasher
        Repositories/        Data-access layer, independent of the ORM/driver
        Interfaces/           Shared contracts/types
        DTOs/                  Typed request/response payload shapes
        Actions/                Single-purpose use-case classes
        Events/ Listeners/       forgejs make:event / make:listener - wired through fastify.events, see Listeners/index.ts
        Jobs/                     forgejs make:job - run via fastify.queue (BullMQ + Redis), see Jobs/index.ts
        Notifications/             Email/SMS/push notification classes
        Policies/                   forgejs make:policy - authorization rules, enforced via Services/Gate.ts's authorize()
        (Http/Middleware/RbacMiddleware.ts)  requireRole / requirePermission - roles defined in config/rbac.ts
        Observers/                   Model lifecycle hooks
        Rules/                        Reusable custom validation rules
        Enums/                         Shared enums/unions
      config/      App, database and auth config
      plugins/      Fastify plugins (container, queue, events, cache, storage, security, CORS, docs, ...)
      routes/       Route files, registered in routes/index.ts
      types/        contracts.ts - DTOs shared with apps/web via the "@api/*" alias
      database/
        migrations/   Knex migrations (SQL drivers)
        seeders/      Seed scripts
        factories/    Fake-data factories for tests/seeders
    storage/
      app/        Local file storage (Services/Storage.ts), served at /storage/*
    tests/
      Feature/   End-to-end route tests
      Unit/      Isolated unit tests
  web/
    src/
      components/ui/   Installed UI components (forgejs ui:add)
      layouts/ pages/ hooks/
      services/   API client code
      stores/      Client-side state
      utils/        Shared helpers
    public/   Static assets served as-is by Vite

docker/   Extra container config (reverse proxy, etc.) - empty until you add one
docs/     Project documentation
scripts/  One-off operational scripts

Dockerfile, compose.yaml, .github/   Build/run/test the API in CI or a container; .github/ also has CodeQL + Dependabot + an SBOM/audit CI gate
```

## Getting started

`apps/api` and `apps/web` are npm workspaces of this project, so one install covers both. The job queue and cache need a real Redis (`docker run -p 6379:6379 redis:7-alpine`, or `docker compose up redis`), pointed at via `REDIS_URL` in `apps/api/.env`:

```bash
forgejs dev                     # installs dependencies if needed, then runs API (http://localhost:4000)
                                 # + web (http://localhost:5173) together - one command end to end
# or separately:
npm install
npm run dev --prefix apps/api
npm run dev --prefix apps/web
```

`forgejs new` also ran `git init` and wired a [Husky](https://typicode.github.io/husky/) pre-commit hook (`.husky/pre-commit`) that type-checks `apps/api` (and `apps/web`, if present) and runs `apps/api`'s test suite before every commit. Edit or delete that file if you want a different check, or none.

## Useful commands

```bash
forgejs make:controller Post
forgejs make:model Post
forgejs make:middleware Auth
forgejs make:service Billing
forgejs make:request CreatePost
forgejs make:job SendWelcomeEmail
forgejs make:event OrderPlaced
forgejs make:listener SendOrderEmail --on OrderPlaced
forgejs make:policy Post
forgejs make:route posts --controller=Post
forgejs make:migration create_posts_table
forgejs make:seeder Post

forgejs db:migrate
forgejs db:seed
forgejs db:rollback

forgejs ui:list
forgejs ui:add navbar sidebar
forgejs ui:remove sidebar

forgejs make:auth session   # or: forgejs make:auth jwt
forgejs make:auth-pages     # adds SignUp/SignIn pages at /sign-up and /sign-in
forgejs user:role jane@example.com admin   # grant an RBAC role
forgejs info
```

## Auth

If this project was created with `--auth session` or `--auth jwt` (or you ran `forgejs make:auth` afterwards), it ships with:

- CSRF protection on every state-changing auth route
- `session`: httpOnly cookie session with server-side expiry (`rolling` sessions), backed by Redis - shared across every API instance and survives a restart, not stuck in one process's memory
- `jwt`: short-lived access token + httpOnly refresh cookie, with a `/refresh` endpoint

Endpoints (mounted at `/api/auth`): `GET /csrf`, `POST /register`, `POST /login`, `POST /logout`, `GET /me`, `POST /refresh` (JWT only), `GET /oidc/login` + `GET /oidc/callback` (SSO, see below), and `GET /admin/ping` (RBAC example, see below).

Run `forgejs make:auth-pages` to add real SignUp/SignIn pages at `/sign-up` and `/sign-in` - they call the same `register`/`login` helpers in `apps/web/src/lib/auth-client.ts`, work the same way regardless of session vs JWT, and show the API's actual error message (invalid credentials, email already in use, etc.) in the form.

Set real secrets in `apps/api/.env` before deploying - `SESSION_SECRET` / `JWT_SECRET` default to an insecure dev value and the app refuses to boot in production until you change them. Passwords are hashed with argon2id, and `login` takes the same amount of time whether the email exists or not (no user-enumeration timing side-channel).

With `--auth jwt`, every access/refresh token carries a `type` claim so one can never be replayed as the other, refresh tokens carry a `jti`, and `logout` revokes that `jti` in the Redis cache for its full remaining lifetime - a stolen refresh token stops working the moment its owner logs out, not just when it expires.

### SSO (OIDC)

Set `OIDC_ISSUER_URL`, `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET`, and `OIDC_REDIRECT_URI` in `apps/api/.env` to enable a "Continue with SSO" button on the generated SignIn page - Authorization Code flow with PKCE, against any standard OIDC provider (Okta, Auth0, Keycloak, Azure AD, Google Workspace, etc.). An account created via SSO gets a random, never-disclosed password hash, so it can only ever sign in through the IdP. Leave `OIDC_ISSUER_URL` unset and the button simply doesn't appear - nothing else changes.

### RBAC

Every user has a `role` (`"user"` by default - there's no self-service way to sign up as anything else). Protect a route with:

```ts
import { requireRole, requirePermission } from "../app/Http/Middleware/RbacMiddleware.js";

fastify.get("/admin/ping", { onRequest: [authMiddleware, requireRole("admin")] }, handler);
// or, for finer-grained checks:
fastify.get("/reports", { onRequest: [authMiddleware, requirePermission("reports.view")] }, handler);
```

Both re-fetch the user from the DB on every request (not from the JWT's claims), so a role change or revocation takes effect on the very next request, not whenever the token happens to expire. Roles/permissions are defined in `src/config/rbac.ts`. Grant a role from the command line - there's no admin UI, by design:

```bash
forgejs user:role jane@example.com admin
```

### Audit logging

`AuditLogger.record({ actorId, actorEmail, action, metadata, ip })` (`app/Services/AuditLogger.ts`) writes an append-only entry - to a real `audit_logs` table on SQL drivers, an `AuditLog` collection on MongoDB, or `storage/audit.log` (JSONL) if no DB driver is configured. Already wired into `register`, `login`, `login_failed`, `logout`, and every `access_denied` from the RBAC middleware - add your own calls for other sensitive actions. It's fire-and-forget (a failed audit write never breaks the request); switch that in `AuditLogger.ts` if your compliance needs require it to block instead.

## Production hardening

Every project ships with this already wired into `apps/api/src/app.ts`, regardless of DB driver or auth strategy:

- **Security headers** - `@fastify/helmet` on every response.
- **Rate limiting** - `@fastify/rate-limit`, `100` requests/minute by default (`RATE_LIMIT_MAX` / `RATE_LIMIT_WINDOW` env vars).
- **Request validation** - Fastify route `schema`s (ajv). `forgejs make:request <Name>` scaffolds one; the auth routes already use real ones (`Http/Requests/Auth/*`), with `maxLength` on every field so a huge payload can't be used to force expensive hashing.
- **Consistent error responses** - a global error handler turns validation failures and thrown errors into the same `{ message }` shape, and never leaks a 500's internals. 5xx errors are also reported to Sentry if `SENTRY_DSN` is set (see Observability, below).
- **CORS** - an explicit `CORS_ORIGIN` allowlist (comma-separated), not a reflect-any-origin default. Required in production - the app refuses to boot without it, same as the JWT/session secrets.
- **OpenAPI docs** - auto-generated from your route schemas, served at `http://localhost:4000/docs` in development. Off by default in production (set `API_DOCS_ENABLED=true` to keep it reachable there).
- **Sanitized CLI input** - `forgejs new <name>` and every `make:*` command reject names containing path separators, quotes, or shell/code metacharacters, so a crafted project or generator name can't write outside the project or inject code into a generated file.
- **Path-safe storage** - `Storage.put/get/delete` resolve every key against the storage root and reject anything that would escape it (`../../etc/passwd`-style traversal).
- **No default DB credentials in production** - the app refuses to boot in production if it's still pointed at the default Postgres/MySQL password with no `DATABASE_URL` override.
- **Tests** - Vitest, with a real example at `apps/api/tests/Feature/health.test.ts` using Fastify's `app.inject()` (no server needs to be running). Run with `npm test --workspace=apps/api`.
- **Docker** - `Dockerfile` + `compose.yaml` at the project root build and run just the API (`docker compose up --build`). `.github/workflows/ci.yml` builds and tests both apps on push/PR.
- **Supply-chain scanning** - `.github/workflows/ci.yml`'s `security` job fails the build on any high/critical vulnerability in a production dependency (`npm audit --omit=dev`) and uploads a CycloneDX SBOM (`npm sbom`) as a build artifact on every run. `.github/workflows/codeql.yml` runs CodeQL static analysis on push/PR/weekly. `.github/dependabot.yml` opens weekly PRs for outdated npm and GitHub Actions dependencies. A fresh project audits clean (`npm audit --omit=dev --audit-level=high`) - the one known exception is `vite`'s dev server (`esbuild`, a devDependency only, never shipped to production); see [GHSA-67mh-4wv8-2f99](https://github.com/advisories/GHSA-67mh-4wv8-2f99).
- **Service container** - `fastify.container.resolve("key")`, a small `bind`/`singleton`/`resolve` registry (see `src/plugins/container.ts`). Not a full IoC framework - it's additive, nothing is forced through it.
- **Job queue (BullMQ + Redis)** - `fastify.queue.dispatch("JobName", payload)` runs jobs off the request path, durable in Redis, with retries (default 3, exponential backoff) and a dead-letter (failed) set you can inspect. Safe to run from multiple API instances, or split workers into their own process for throughput. `forgejs make:job <Name>` scaffolds one and registers it in `Jobs/index.ts`.
- **Events & listeners** - `fastify.events.emit(new SomeEvent(...))` fans out to every listener wired in `Listeners/index.ts` (in-process, synchronous pub/sub). `forgejs make:event` / `make:listener --on <Event>` scaffold and wire both halves. Auth's `register()` already emits `UserRegistered`.
- **Policies** - `UserPolicy.view(actor, target)` + `authorize()` from `Services/Gate.ts` (throws, caught by the global error handler as a 403). Wired into `/api/auth/me` as a working example; `forgejs make:policy <Name>` scaffolds more.
- **ORM relationships** - SQL models extend the base `Model` class and get `hasMany`/`belongsTo`/`hasOne` static helpers on top of Knex (e.g. `User.hasMany(Post, "userId", user.id)`). Rows are still plain objects, not active-record instances - relations are called as static methods with the parent id.
- **Cache (Redis)** - `fastify.cache.remember(key, ttlMs, resolve)` / `.get` / `.set` / `.forget` (see `plugins/cache.ts`), shared across every process/instance since it lives in Redis, not process memory.
- **Mail** - `Mailer.send({ to, subject, text })` (`app/Services/Mailer.ts`). Defaults to `MAIL_DRIVER=log` (prints to the console, nothing leaves the box); set `MAIL_DRIVER=smtp` + `SMTP_*` env vars for a real send. The `log` driver redacts the message body in production, so real mail content (password-reset links, etc.) never ends up in production logs.
- **File storage** - `Storage.put/get/delete/url` (`app/Services/Storage.ts`), local disk under `storage/app`, served back out at `/storage/*`. Swap for an S3 driver behind the same four methods if files need to outlive this one machine.
- **Typed client** - the web app imports `AuthUser`/`ApiResult` straight from `apps/api/src/types/contracts.ts` via the `@api/*` alias (type-only, erased at build time), instead of redeclaring its own copy that could drift from the API's actual shape.
- **Clean 404s** - the API returns a generic `{ message: "Not found" }` instead of echoing back the route pattern; the web app has a real `NotFound` page wired through `react-router-dom` for any unmatched route.

## Observability

All three pieces below are inert out of the box - nothing is sent anywhere, and there's no overhead, until you set the relevant env var.

- **Metrics** - Prometheus-format metrics at `GET /metrics` (default Node.js process metrics, plus an `http_request_duration_seconds` histogram labeled by method/route/status). Always on - point a Prometheus `scrape_configs` entry at it, or just curl it.
- **Tracing** - OpenTelemetry, instrumenting incoming requests and outgoing HTTP/fetch calls. Set `OTEL_EXPORTER_OTLP_ENDPOINT` to any OTLP/HTTP collector (an OpenTelemetry Collector, Jaeger, Tempo, Honeycomb, etc.) to turn it on; `OTEL_SERVICE_NAME` controls the service name spans are tagged with. Both `npm run dev` and `npm run build && npm run start` load `src/observability/otel-hook.mjs` via Node's `--import` flag - this is required for OpenTelemetry's HTTP instrumentation to work under ESM (`import`, not `require`, never goes through the hook Node's instrumentation libraries normally patch) - don't strip it from the scripts if you customize them.
- **Error tracking** - Sentry-style error reporting via `@sentry/node`. Set `SENTRY_DSN` to turn it on; every 5xx the global error handler catches is reported with `Sentry.captureException`. `SENTRY_TRACES_SAMPLE_RATE` controls Sentry's own performance sampling (default `0`).

Published to npm as [`@sahan_chamod/forgejs`](https://www.npmjs.com/package/@sahan_chamod/forgejs) - `npx @sahan_chamod/forgejs new my-app`. Not yet included, intentionally: an admin/scaffolding panel, multi-tenancy, and signature-based (HMAC) request signing - add those yourself if/when you actually need them.
