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
        Services/           forgejs make:service - plus the built-in Mailer, Storage, Gate, PasswordHasher
        Repositories/        Data-access layer, independent of the ORM/driver
        Interfaces/           Shared contracts/types
        DTOs/                  Typed request/response payload shapes
        Actions/                Single-purpose use-case classes
        Events/ Listeners/       forgejs make:event / make:listener - wired through fastify.events, see Listeners/index.ts
        Jobs/                     forgejs make:job - run via fastify.queue, persisted to storage/queue.jsonl, see Jobs/index.ts
        Notifications/             Email/SMS/push notification classes
        Policies/                   forgejs make:policy - authorization rules, enforced via Services/Gate.ts's authorize()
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
      queue.jsonl   Pending/in-flight queue jobs (gitignored, runtime only)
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

Dockerfile, compose.yaml, .github/workflows/ci.yml   Build/run/test the API in CI or a container
```

## Getting started

`apps/api` and `apps/web` are npm workspaces of this project, so one install covers both:

```bash
npm install

forgejs dev                     # runs API (http://localhost:4000) + web (http://localhost:5173) together
# or separately:
npm run dev --prefix apps/api
npm run dev --prefix apps/web
```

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
forgejs info
```

## Auth

If this project was created with `--auth session` or `--auth jwt` (or you ran `forgejs make:auth` afterwards), it ships with:

- CSRF protection on every state-changing auth route
- `session`: httpOnly cookie session with server-side expiry (`rolling` sessions)
- `jwt`: short-lived access token + httpOnly refresh cookie, with a `/refresh` endpoint

Endpoints (mounted at `/api/auth`): `GET /csrf`, `POST /register`, `POST /login`, `POST /logout`, `GET /me`, and `POST /refresh` (JWT only).

Run `forgejs make:auth-pages` to add real SignUp/SignIn pages at `/sign-up` and `/sign-in` - they call the same `register`/`login` helpers in `apps/web/src/lib/auth-client.ts`, work the same way regardless of session vs JWT, and show the API's actual error message (invalid credentials, email already in use, etc.) in the form.

Set real secrets in `apps/api/.env` before deploying - `SESSION_SECRET` / `JWT_SECRET` default to an insecure dev value and the app refuses to boot in production until you change them. Passwords are hashed with argon2id.

## Production hardening

Every project ships with this already wired into `apps/api/src/app.ts`, regardless of DB driver or auth strategy:

- **Security headers** - `@fastify/helmet` on every response.
- **Rate limiting** - `@fastify/rate-limit`, `100` requests/minute by default (`RATE_LIMIT_MAX` / `RATE_LIMIT_WINDOW` env vars).
- **Request validation** - Fastify route `schema`s (ajv). `forgejs make:request <Name>` scaffolds one; the auth routes already use real ones (`Http/Requests/Auth/*`).
- **Consistent error responses** - a global error handler turns validation failures and thrown errors into the same `{ message }` shape, and never leaks a 500's internals.
- **OpenAPI docs** - auto-generated from your route schemas, served at `http://localhost:4000/docs`.
- **Tests** - Vitest, with a real example at `apps/api/tests/Feature/health.test.ts` using Fastify's `app.inject()` (no server needs to be running). Run with `npm test --workspace=apps/api`.
- **Docker** - `Dockerfile` + `compose.yaml` at the project root build and run just the API (`docker compose up --build`). `.github/workflows/ci.yml` builds and tests both apps on push/PR.
- **Service container** - `fastify.container.resolve("key")`, a small `bind`/`singleton`/`resolve` registry (see `src/plugins/container.ts`). Not a full IoC framework - it's additive, nothing is forced through it.
- **Durable job queue** - `fastify.queue.dispatch("JobName", payload)` runs jobs off the request path and persists the pending list to `storage/queue.jsonl`, so a crash or restart replays whatever didn't finish. `forgejs make:job <Name>` scaffolds one and registers it in `Jobs/index.ts`. Still single-process, in order, no retries/backoff - swap in BullMQ + Redis if you need more than that.
- **Events & listeners** - `fastify.events.emit(new SomeEvent(...))` fans out to every listener wired in `Listeners/index.ts` (in-process, synchronous pub/sub). `forgejs make:event` / `make:listener --on <Event>` scaffold and wire both halves. Auth's `register()` already emits `UserRegistered`.
- **Policies** - `UserPolicy.view(actor, target)` + `authorize()` from `Services/Gate.ts` (throws, caught by the global error handler as a 403). Wired into `/api/auth/me` as a working example; `forgejs make:policy <Name>` scaffolds more.
- **ORM relationships** - SQL models extend the base `Model` class and get `hasMany`/`belongsTo`/`hasOne` static helpers on top of Knex (e.g. `User.hasMany(Post, "userId", user.id)`). Rows are still plain objects, not active-record instances - relations are called as static methods with the parent id.
- **Cache** - `fastify.cache.remember(key, ttlMs, resolve)` / `.get` / `.set` / `.forget`, in-memory with TTL (see `plugins/cache.ts`). Swap for Redis if you need it shared across processes.
- **Mail** - `Mailer.send({ to, subject, text })` (`app/Services/Mailer.ts`). Defaults to `MAIL_DRIVER=log` (prints to the console, nothing leaves the box); set `MAIL_DRIVER=smtp` + `SMTP_*` env vars for a real send.
- **File storage** - `Storage.put/get/delete/url` (`app/Services/Storage.ts`), local disk under `storage/app`, served back out at `/storage/*`. Swap for an S3 driver behind the same four methods if files need to outlive this one machine.
- **Typed client** - the web app imports `AuthUser`/`ApiResult` straight from `apps/api/src/types/contracts.ts` via the `@api/*` alias (type-only, erased at build time), instead of redeclaring its own copy that could drift from the API's actual shape.
- **Clean 404s** - the API returns a generic `{ message: "Not found" }` instead of echoing back the route pattern; the web app has a real `NotFound` page wired through `react-router-dom` for any unmatched route.

Published to npm as [`@sahan_chamod/forgejs`](https://www.npmjs.com/package/@sahan_chamod/forgejs) - `npx @sahan_chamod/forgejs new my-app`. Not yet included, intentionally: an admin/scaffolding panel.
