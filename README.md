<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0f172a,100:334155&height=220&section=header&text=ForgeJS&fontSize=70&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=Fastify%20%2B%20React%20%2B%20Tailwind%2C%20scaffolded%20in%20seconds&descAlignY=58&descSize=18" width="100%" alt="ForgeJS banner" />

<br/>

[![Typing SVG](https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=22&pause=1200&color=38BDF8&center=true&vCenter=true&width=700&lines=forgejs+new+my-app+--db+sqlite;forgejs+make%3Acontroller+Post;forgejs+ui%3Aadd+navbar+sidebar+button;forgejs+audit;forgejs+gh%3Aprotect+--dry-run;forgejs+dev)](https://git.io/typing-svg)

<p>
  <img src="https://img.shields.io/badge/API-Fastify-black?style=for-the-badge&logo=fastify&logoColor=white" alt="Fastify" />
  <img src="https://img.shields.io/badge/Frontend-React-20232a?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Styling-TailwindCSS-0f172a?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8" alt="Tailwind" />
  <img src="https://img.shields.io/badge/Language-TypeScript-3178c6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p>
  <img src="https://img.shields.io/badge/SQL-Postgres%20%7C%20MySQL%20%7C%20SQLite-4479A1?style=flat-square&logo=postgresql&logoColor=white" alt="SQL drivers" />
  <img src="https://img.shields.io/badge/NoSQL-MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white" alt="MongoDB driver" />
  <img src="https://img.shields.io/badge/Components-106%20prebuilt-f97316?style=flat-square" alt="106 components" />
  <img src="https://img.shields.io/badge/License-MIT-22c55e?style=flat-square" alt="MIT License" />
</p>
<p>
  <a href="https://www.npmjs.com/package/@sahan_chamod/forgejs"><img src="https://img.shields.io/npm/v/@sahan_chamod/forgejs?style=flat-square&color=cb3837&logo=npm&label=npm" alt="npm version" /></a>
</p>

**An opinionated full-stack framework** — a Fastify API with a structured, convention-based
folder layout, a React + Tailwind frontend, SQL or NoSQL out of the box, and a CLI that
scaffolds all of it plus **106 prebuilt, mobile-responsive Tailwind components** with a live visual gallery.

</div>

<br/>

## 📑 Table of contents

- [What you get](#-what-you-get)
- [Quick start](#-quick-start)
- [The 106 components](#-the-106-components)
- [Pick your database](#-pick-your-database)
- [Architecture](#-architecture)
- [Build a resource, start to finish](#-build-a-resource-start-to-finish)
- [Environment variables](#-environment-variables)
- [Project structure](#-project-structure)
- [Developing the CLI](#-developing-the-cli)
- [Command reference & usage](#-command-reference--usage)
- [FAQ / Troubleshooting](#-faq--troubleshooting)

<br/>

## ✨ What you get

| | |
|---|---|
| 🏗️ **`forgejs new <app>`** | Scaffolds a Fastify API (`app/Http/Controllers`, `Middleware`, `Models`, `Services`, `Events`/`Listeners`, `Jobs`, `Policies`, `routes`, `database`) and a React + Vite + Tailwind frontend as one npm workspace - also runs `git init` and wires a Husky pre-commit hook (typecheck + tests) by default. |
| 🗄️ **SQL or NoSQL, chosen at setup** | PostgreSQL, MySQL, or SQLite via Knex — or MongoDB via Mongoose (`--db postgres\|mysql\|sqlite\|mongodb\|none`). `make:model` generates the right kind of model for whichever driver the project uses; SQL models get `hasMany`/`belongsTo`/`hasOne` relation helpers for free. |
| 🔐 **Auth, built in** | `--auth session\|jwt`, argon2id password hashing (timing-safe, enumeration-resistant login), CSRF on every mutating auth route, RBAC (`requireRole`/`requirePermission`, granted via `forgejs user:role`), audit logging on every sensitive action, refresh-token revocation on logout, SSO via OIDC (Authorization Code + PKCE, "Continue with SSO"), and `make:auth-pages` for ready-made SignUp/SignIn screens. |
| 🛡️ **Production hardening, by default** | Helmet security headers, rate limiting, schema validation, a unified error shape, an allowlisted CORS origin (required, not defaulted, in production), OpenAPI docs at `/docs` (off by default in production), sanitized CLI inputs, path-traversal-safe storage, Redis-backed sessions (scale past one instance), Vitest, Docker + CI — all wired in, no opt-in required. |
| 🔗 **Supply-chain attestation** | CI fails the build on a high/critical vulnerability in a production dependency, generates a CycloneDX SBOM on every run, CodeQL static analysis on push/PR/weekly, and Dependabot for npm + GitHub Actions — all wired into every scaffolded project's `.github/`. |
| 📈 **Observability, built in** | Prometheus metrics at `/metrics`, OpenTelemetry distributed tracing over OTLP, and Sentry-style error tracking — all inert until you point them at a collector/DSN, zero config to turn on. |
| ⚙️ **App-layer building blocks** | A BullMQ + Redis job queue (retries, backoff, dead-letter), in-process events/listeners, policies + a `Gate.authorize()`, a Redis-backed cache, mail (log/SMTP), and local file storage — each a few lines, not a new framework to learn. |
| ⚡ **Code generators** | `make:controller`, `make:middleware`, `make:model`, `make:service`, `make:request`, `make:job`, `make:event`, `make:listener`, `make:policy`, `make:route` (auto-wires into `routes/index.ts`), `make:migration`, `make:seeder`. |
| 🌱 **Database commands** | `db:migrate`, `db:rollback`, `db:seed`. |
| 🎨 **106 prebuilt Tailwind components** | Mobile-responsive by default, across 7 categories (layout, forms, surfaces, feedback, data-display, utility, charts) — including 11 dependency-free SVG/CSS chart components. Install with `ui:add <name>`, remove with `ui:remove <name>`, browse with `ui:list`, or explore the **visual gallery** at `/components` with live previews of every component. |
| 🖼️ **Visual component gallery** | Every scaffolded project ships with a `/components` page — a searchable, categorized gallery with **live visual previews** of all 106 components, installed-status badges, source-code viewer, and one-click install commands. |
| 🧱 **`forgejs new --api-only`** | Scaffolds just the backend - no `apps/web`, no frontend build/CI job - for a project that's an API with no UI of its own. |
| 🔔 **Global toast notifications** | `ui:add toaster` installs a `<ToastProvider>` + `useToast()` hook — wrap your app once, then call `toast({ variant, title, description })` from anywhere. |
| 🎭 **`forgejs ui:mui`** | Opt-in Material UI support — installs `@mui/material`, wires a `ThemeProvider` + `CssBaseline` into `main.tsx`, so you can use MUI components alongside or instead of the Tailwind ones. |
| 🧪 **`make:test <name>`** | Generates a QA-friendly Feature test for a resource's CRUD routes — a checklist comment plus runnable happy-path/validation/404/auth stubs, so QA has a starting point instead of a blank file. |
| 🩺 **`forgejs audit`** | A production-readiness scorecard for a scaffolded project — checks secrets, DB credentials, CORS, exposed Redis, `.env` hygiene, and dependency vulnerabilities (`npm audit --omit=dev --audit-level=high`), pass/warn/fail. |
| 🔒 **`forgejs gh:protect`** | One command to lock down the repo on GitHub — required PR reviews, required status checks, no force-pushes/deletions — via your own authenticated `gh` CLI. |
| ✅ **The CLI is tested, not just hand-verified** | Unit tests cover the template-patching logic (`applyAuthStrategy`, `applyDbDriver`, `stripWebApp`, `assertSafeName`, the generators) and CI scaffolds a real project for every `--db`/`--auth` combination, installs it, type-checks it, and boots it against real Postgres/MySQL/MongoDB service containers. |
| 🚀 **`forgejs dev`** | Runs the API and the web app together with prefixed, color-coded logs. |
| 🔍 **`forgejs info`** | Shows a project's configured driver and installed components. |

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=rect&color=0:0f172a,100:334155&height=6&animation=fadeIn" width="100%" alt="" />

</div>

<br/>

## 🎬 Quick start

```bash
npx @sahan_chamod/forgejs new my-app --db sqlite --auth jwt
cd my-app
npm install
forgejs dev
```

<div align="center">
<table>
<tr><td>

```
✓ Project files created in ./my-app
→ Fastify API      http://localhost:4000
→ React + Tailwind http://localhost:5173
```

</td></tr>
</table>
</div>

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=rect&color=0:0f172a,100:334155&height=6&animation=fadeIn" width="100%" alt="" />

</div>

<br/>

## 🧩 The 106 components

<div align="center">

[![Typing SVG](https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=18&pause=1000&color=F97316&center=true&vCenter=true&width=700&lines=forgejs+ui%3Aadd+navbar+sidebar+button;forgejs+ui%3Aadd+modal+commandpalette+drawer;forgejs+ui%3Aadd+table+calendar+pricingcard;forgejs+ui%3Aadd+datepicker+combobox+tagsinput)](https://git.io/typing-svg)

</div>

Every scaffolded project ships with a **visual component gallery** at `/components` — a searchable, categorized page with live previews of all 106 components, source-code viewer, and one-click install commands.

<div align="center">

| Layout (15) | Forms (21) | Surfaces (11) | Feedback (15) | Data Display (24) | Utility (9) | Charts (11) |
|:---:|:---:|:---:|:---:|:---:|:---:|:---:|
| Navbar | Button | Card | Alert | Avatar | CopyButton | BarChart |
| Sidebar | Input | Modal | Badge | AvatarGroup | Kbd | HorizontalBarChart |
| Footer | Dropdown | Tabs | Toast / Toaster | Table | CodeBlock | LineChart |
| Breadcrumb | Checkbox | Accordion | Spinner | Pagination | Truncate | MultiLineChart |
| Stepper | RadioGroup | Drawer | Tooltip | StatCard | Highlight | AreaChart |
| PageHeader | Switch | Popover | Progress | Rating | ScrollToTop | DonutChart |
| Divider | Textarea | ConfirmDialog | Skeleton | Timeline | ThemeSwitcher | PieChart |
| Container | Select | Sheet | EmptyState | DescriptionList | VisuallyHidden | Sparkline |
| Stack | Slider | CommandPalette | Banner | Chip | StepperForm | ProgressRing |
| AspectRatio | SearchInput | ContextMenu | Callout | TreeView | | RadarChart |
| ScrollArea | PasswordInput | HoverCard | Countdown | Calendar | | Heatmap |
| Collapsible | FileDropzone | | LoadingOverlay | List | | |
| Resizable | NumberInput | | InlineAlert | PricingCard | | |
| BottomNav | PinInput | | NotificationItem | TestimonialCard | | |
| MegaMenu | TagsInput | | | FeatureCard | | |
| | ToggleGroup | | | UserCard | | |
| | Combobox | | | MetricBar | | |
| | FormField | | | ActivityFeed | | |
| | FileButton | | | FileList | | |
| | ColorSwatch | | | SortableHeader | | |
| | DatePicker | | | KanbanColumn | | |
| | | | | Stat | | |
| | | | | ComparisonTable | | |
| | | | | Marquee | | |

</div>

```bash
forgejs ui:list              # browse all 106
forgejs ui:add navbar sidebar button card modal
forgejs ui:remove sidebar
```

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=rect&color=0:334155,100:0f172a&height=6&animation=fadeIn" width="100%" alt="" />

</div>

<br/>

## 🗄️ Pick your database

```bash
forgejs new my-app --db postgres   # SQL, via Knex
forgejs new my-app --db mysql      # SQL, via Knex
forgejs new my-app --db sqlite     # SQL, via Knex — zero external server
forgejs new my-app --db mongodb    # NoSQL, via Mongoose
forgejs new my-app --db none       # wire up your own later
```

`make:model <Name>` always generates the right shape for the chosen driver:

```mermaid
flowchart LR
    A["forgejs make:model Post"] --> B{Project driver?}
    B -- postgres / mysql / sqlite --> C["Knex query-builder model"]
    B -- mongodb --> D["Mongoose schema + model"]
    B -- none --> E["Plain stub, wire up later"]
```

<br/>

## 📐 Architecture

```mermaid
flowchart TB
    CLI["forgejs CLI"] -->|new| Project
    subgraph Project["Generated project (one npm workspace)"]
        API["apps/api — Fastify\nHttp/Controllers · Middleware · Models · Services\nEvents/Listeners · Jobs · Policies\nroutes · database · storage"]
        WEB["apps/web — React + Vite + Tailwind\ncomponents/ui · pages · layouts"]
    end
    CLI -->|make:*| API
    CLI -->|ui:add / ui:remove| WEB
    API <-->|"/api/*"| WEB
```

<br/>

## 🚀 Build a resource, start to finish

A worked example - scaffolding a blog, then adding a `Post` resource end to end: model,
controller, route, test, migration, and a real request against it.

```bash
npx @sahan_chamod/forgejs new blog --db sqlite --auth jwt
cd blog
npm install

forgejs make:model Post                    # apps/api/src/app/Models/Post.ts (Knex query-builder model)
forgejs make:migration posts               # apps/api/src/database/migrations/<ts>_posts.cjs, table "posts"
forgejs make:controller Post               # apps/api/src/app/Http/Controllers/Api/V1/PostController.ts
forgejs make:route posts --controller Post # apps/api/src/routes/posts.ts, auto-registered in routes/index.ts
forgejs make:test Post                     # apps/api/tests/Feature/Post.test.ts
```

`make:controller` generates a real, runnable CRUD skeleton - not an empty stub - with the
right HTTP shape already in place, so `forgejs dev` and the generated test both work
immediately, before you've written a single line of your own:

```ts
export class PostController {
  async index(request, reply) { return reply.send({ data: [] }); }               // GET  /api/posts
  async show(request, reply)  { return reply.send({ data: { id } }); }           // GET  /api/posts/:id
  async store(request, reply) { return reply.code(201).send({ data: request.body }); } // POST /api/posts
  async update(request, reply){ return reply.send({ data: { id, ...body } }); }  // PUT  /api/posts/:id
  async destroy(request, reply){ return reply.code(204).send(); }                // DELETE /api/posts/:id
}
```

`make:route` always registers under the `/api` prefix. Fill in the migration's columns,
write the matching fields on the model, replace each controller method's body with real
`Post` queries, run the migration, then hit it:

```bash
forgejs db:migrate
forgejs dev

curl -X POST http://localhost:4000/api/posts \
  -H "Content-Type: application/json" \
  -d '{"title": "Hello", "body": "First post"}'
# -> 201 {"data":{"title":"Hello","body":"First post"}}

curl http://localhost:4000/api/posts
# -> 200 {"data":[]}   (until the controller is wired to the model's real query)
```

`forgejs make:test Post` already generated `apps/api/tests/Feature/Post.test.ts` with a
QA checklist and runnable stubs for this exact flow - happy path, validation, 404s, and
two `it.todo()` auth placeholders - so there's a test file to fill in, not a blank page.
Husky's pre-commit hook (wired in automatically by `forgejs new`) runs `apps/api`'s test
suite and type-checks before every commit, so a broken `Post` controller never reaches
`git push` in the first place.

<br/>

## 🧵 Environment variables

Every variable below lives in `apps/api/.env.example` once its feature is wired in -
`forgejs new` only writes the block for what you actually chose (`--db`, `--auth`); copy
it to `.env` and fill in real values before deploying. `forgejs audit` checks the
security-relevant ones (secrets still on their default, missing `CORS_ORIGIN`, an exposed
Redis port) against exactly this list.

| Variable | Default | Notes |
|---|---|---|
| `PORT` | `4000` | |
| `HOST` | `0.0.0.0` | |
| `NODE_ENV` | `development` | Set to `production` to flip every production-only gate below. |
| `CORS_ORIGIN` | *(unset)* | Comma-separated allowed origins. **Required in production** - `cors.ts` throws on boot without it. |
| `REDIS_URL` | `redis://localhost:6379` | Backs the job queue, the cache, and (once enabled) the session store. |
| `MAIL_DRIVER` | `log` | `log` prints to stdout (redacted in production); `smtp` sends for real. |
| `MAIL_FROM` / `SMTP_HOST` / `SMTP_PORT` / `SMTP_SECURE` / `SMTP_USER` / `SMTP_PASS` | — | Only read when `MAIL_DRIVER=smtp`. |
| `SENTRY_DSN` | *(unset)* | Error tracking - inert until set, zero config otherwise. |
| `OTEL_EXPORTER_OTLP_ENDPOINT` / `OTEL_SERVICE_NAME` | *(unset)* / `<app>-api` | Point the endpoint at an OTLP collector (Jaeger, Tempo, Honeycomb, ...) to enable tracing. |
| `API_DOCS_ENABLED` | `false` | Set `true` to keep Swagger UI reachable at `/docs` in production. |

**Database** (one block, chosen by `--db` at scaffold time):

| Driver | Variables | Default |
|---|---|---|
| `postgres` | `DATABASE_URL` or `DB_HOST`/`DB_PORT`/`DB_USER`/`DB_PASSWORD`/`DB_NAME` | `postgres://postgres:postgres@localhost:5432/<app>` |
| `mysql` | same shape as postgres | `mysql://root:@localhost:3306/<app>` |
| `sqlite` | `DATABASE_URL` (a file path) | `./<app>.sqlite3` |
| `mongodb` | `MONGODB_URI` | `mongodb://localhost:27017/<app>` |

**Auth** (one block, chosen by `--auth`):

| Strategy | Variables | Notes |
|---|---|---|
| `session` | `SESSION_SECRET`, `SESSION_MAX_AGE_MS` | `SESSION_SECRET` ships with an insecure dev default - `forgejs audit` fails if it's still set in production. |
| `jwt` | `JWT_SECRET`, `JWT_ACCESS_TOKEN_TTL`, `JWT_REFRESH_TOKEN_TTL`, `JWT_REFRESH_COOKIE_NAME`, `JWT_REFRESH_COOKIE_MAX_AGE_SEC` | Same dev-default rule applies to `JWT_SECRET`. |
| both | `OIDC_ISSUER_URL`, `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET`, `OIDC_REDIRECT_URI`, `OIDC_SCOPES`, `FRONTEND_URL` | SSO - leave `OIDC_ISSUER_URL` unset to disable "Continue with SSO" entirely. |

<br/>

## 📂 Project structure

The CLI's own repo:

```
packages/
  cli/
    src/               CLI source (TypeScript)
    templates/
      project/         the scaffold forgejs new copies (apps/api + apps/web)
      db-drivers/      per-driver config/database.ts, knexfile.cjs, deps, env vars
      components/      the 106 prebuilt Tailwind components + registry.json
      scripts/         helper scripts shipped with the CLI (seeder runner)
    tests/
      unit/            template-patching logic, generators, assertSafeName
      integration/     scaffold -> install -> type-check -> boot, per --db/--auth combo
```

What `forgejs new my-app --db postgres --auth jwt` actually writes (every file, real
output - trimmed only where a folder repeats the same `.gitkeep`/example-file pattern
already shown elsewhere):

```
my-app/
├── .git/                              # forgejs new runs git init for you
├── .github/
│   ├── dependabot.yml                 # npm + GitHub Actions, weekly
│   └── workflows/
│       ├── ci.yml                     # api/web build+test, dependency audit, SBOM
│       └── codeql.yml                 # static analysis, push/PR/weekly
├── .husky/
│   └── pre-commit                     # typecheck + test apps/api (and apps/web) before every commit
├── apps/
│   ├── api/                           # Fastify
│   │   ├── .env.example
│   │   ├── knexfile.cjs               # SQL drivers only
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   ├── Actions/           # one-off use-case classes (ExampleAction.ts)
│   │   │   │   ├── DTOs/              # request/response shape types (ExampleDto.ts)
│   │   │   │   ├── Enums/             # shared enums/unions (ExampleEnum.ts)
│   │   │   │   ├── Events/            # domain events (make:event)
│   │   │   │   ├── Http/
│   │   │   │   │   ├── Controllers/
│   │   │   │   │   │   ├── Api/V1/    # make:controller output lands here
│   │   │   │   │   │   └── Auth/      # AuthController.ts - only if --auth isn't none
│   │   │   │   │   ├── Middleware/    # Auth/Rbac/Logger middleware
│   │   │   │   │   ├── Requests/      # ajv validation schemas (make:request; Auth/ if auth enabled)
│   │   │   │   │   └── Resources/     # response transformers (ExampleResource.ts)
│   │   │   │   ├── Interfaces/        # shared contracts (ExampleInterface.ts)
│   │   │   │   ├── Jobs/              # BullMQ jobs (make:job)
│   │   │   │   ├── Listeners/         # event listeners (make:listener)
│   │   │   │   ├── Models/            # Knex model or Mongoose schema (make:model)
│   │   │   │   ├── Notifications/     # mail/SMS/push classes (ExampleNotification.ts)
│   │   │   │   ├── Observers/         # model lifecycle hooks (ExampleObserver.ts)
│   │   │   │   ├── Policies/          # authorization policies (UserPolicy.ts if auth enabled)
│   │   │   │   ├── Repositories/      # data-access layer, ORM-independent (ExampleRepository.ts)
│   │   │   │   ├── Rules/             # reusable validators (ExampleRule.ts)
│   │   │   │   └── Services/          # Gate, Mailer, Storage, PasswordHasher, AuditLogger
│   │   │   ├── config/                # app, auth, database, oidc, rbac
│   │   │   ├── database/
│   │   │   │   ├── migrations/        # make:migration (SQL drivers)
│   │   │   │   ├── seeders/           # make:seeder
│   │   │   │   └── factories/
│   │   │   ├── observability/         # Sentry, OpenTelemetry
│   │   │   ├── plugins/               # cors, security, errorHandler, queue, cache, docs, metrics, events, auth, storage
│   │   │   ├── routes/                # health, auth, oidc, index.ts (registers everything under /api)
│   │   │   ├── types/                 # shared TS contracts
│   │   │   ├── app.ts                 # builds the Fastify instance, registers plugins/routes
│   │   │   └── server.ts              # connects the DB, starts listening
│   │   ├── storage/app/               # local file storage (path-traversal-safe)
│   │   └── tests/
│   │       ├── Feature/               # make:test output; health.test.ts ships by default
│   │       └── Unit/
│   └── web/                           # React + Vite + Tailwind (absent entirely with --api-only)
│       ├── public/
│       ├── src/
│       │   ├── components/ui/         # ui:add output lands here
│       │   ├── hooks/ layouts/ services/ stores/ utils/
│       │   ├── lib/                   # cn() helper; auth-client.ts if auth enabled
│       │   ├── pages/                 # Home.tsx, NotFound.tsx
│       │   ├── App.tsx                # routes; make:auth-pages/ui wiring edits this
│       │   └── main.tsx
│       ├── index.html
│       └── vite.config.ts / tailwind.config.js
├── docker/
├── docs/
├── scripts/
├── compose.yaml                       # Postgres/MySQL/MongoDB/Redis, matched to --db
├── Dockerfile                         # multi-stage, apps/api only
├── forgejs.config.json                # { name, database: { driver }, auth: { strategy } } - read by forgejs info/dev
├── .gitignore / .dockerignore
├── package.json                       # npm workspaces root; dev:api (+ dev:web); prepare: husky
└── README.md                          # generated, project-specific getting-started doc
```

<br/>

## 🛠️ Developing the CLI

```bash
cd packages/cli
npm install
npm run build        # tsup -> dist/index.js
node bin/forgejs.js --help

npm test                  # unit tests: database.ts/auth.ts/new.ts's template-patching logic, generators, assertSafeName
npm run test:integration  # scaffolds a real project per --db/--auth combo, installs, type-checks, boots it
```

CI (`.github/workflows/cli-tests.yml`, this repo's own - not the one scaffolded projects get) runs both on every push: the integration job is a 5 x 3 matrix over every `--db`/`--auth` combination, each in its own job with real Postgres/MySQL/MongoDB service containers where the driver needs one.

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=rect&color=0:0f172a,100:334155&height=6&animation=fadeIn" width="100%" alt="" />

</div>

<br/>

## 📋 Command reference & usage

<div align="center">

[![Typing SVG](https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=18&pause=1000&color=38BDF8&center=true&vCenter=true&width=700&lines=forgejs+make%3Acontroller+Post;forgejs+make%3Amodel+Post;forgejs+make%3Aroute+posts+--controller+Post;forgejs+make%3Atest+Post;forgejs+audit)](https://git.io/typing-svg)

</div>

Run `forgejs <command> --help` for any command's own help text. Every `make:*` and
`new` name is sanitized (letters, digits, spaces, `-`, `_` only) - no path separators,
quotes, or shell/code metacharacters.

### Scaffolding

```bash
forgejs new <app-name> [options]
  --db <driver>      postgres | mysql | sqlite | mongodb | none   (prompted if omitted)
  --auth <strategy>  none | session | jwt                         (prompted if omitted)
  --api-only         scaffold only the backend API - no apps/web, no frontend build/CI job
  --no-install       skip npm install

forgejs new my-app --db postgres --auth jwt
forgejs new my-app --db sqlite --auth session
forgejs new my-app --db none --no-install     # wire up a DB yourself later
forgejs new my-api --db postgres --auth jwt --api-only   # backend only, no apps/web

forgejs dev    # one command: installs dependencies if needed, then runs the API (:4000)
               # and web app (:5173) together, color-coded logs (API alone if --api-only)
forgejs info   # show this project's DB driver, auth strategy, and installed UI components
```

### Code generators

```bash
forgejs make:controller <Name>                       # apps/api/src/app/Http/Controllers/Api/V1
forgejs make:middleware <Name>                        # apps/api/src/app/Http/Middleware
forgejs make:model <Name>                             # Knex model (SQL) or Mongoose schema (MongoDB)
forgejs make:service <Name>                           # apps/api/src/app/Services
forgejs make:request <Name>                           # a route validation schema (ajv)
forgejs make:job <Name>                               # a background job, auto-registered with the queue
forgejs make:event <Name>                             # a domain event
forgejs make:listener <Name> -e, --on <Event>         # wired to an event - e.g.:
forgejs make:listener SendOrderEmail --on OrderPlaced
forgejs make:policy <Name>                            # an authorization policy
forgejs make:route <name> [-c, --controller <Name>]  # a resourceful route, auto-registered - e.g.:
forgejs make:route posts --controller Post
forgejs make:migration <name>                         # a Knex migration (SQL drivers only)
forgejs make:seeder <Name>                            # a seeder
forgejs make:test <Name>                              # a QA-friendly Feature test (CRUD happy path, validation, 404s, auth) - e.g.:
forgejs make:test Post                                # -> apps/api/tests/Feature/Post.test.ts
```

### Auth & RBAC

```bash
forgejs make:auth <session|jwt>              # add/replace the auth strategy on an existing project
forgejs make:auth-pages                      # SignUp/SignIn pages at /sign-up and /sign-in
forgejs user:role <email> <role>             # grant an RBAC role - e.g.:
forgejs user:role jane@example.com admin
```

### Database

```bash
forgejs db:migrate              # run pending Knex migrations (SQL drivers)
forgejs db:rollback             # roll back the last migration batch
forgejs db:seed [name]          # run all seeders, or one by name
```

### UI components

```bash
forgejs ui:list                           # browse all 106 prebuilt components
forgejs ui:add <names...>                 # install one or more - e.g.:
forgejs ui:add navbar sidebar button card modal
forgejs ui:remove <names...>              # remove previously installed components

forgejs ui:add toaster                    # global toast notifications - then in main.tsx:
                                           #   <ToastProvider><App /></ToastProvider>
                                           # and anywhere else:
                                           #   const { toast } = useToast();
                                           #   toast({ variant: "success", title: "Saved" });

forgejs ui:mui                            # opt in to Material UI - installs @mui/material,
                                           # wires ThemeProvider + CssBaseline into main.tsx
```

### Security & GitHub

```bash
forgejs audit                             # production-readiness scorecard: secrets, DB creds, CORS,
                                           # exposed Redis, .env hygiene, dependency vulnerabilities

forgejs gh:protect [options]              # lock down the repo on GitHub via your authenticated `gh` CLI
  --branch <name>      defaults to the repo's default branch
  --checks <names...>  required status checks (defaults to this project's own ci.yml jobs: api, web, security)
  --reviews <count>    required approving reviews before merge (default: 1)
  --dry-run            print what would be configured without changing anything
  -y, --yes            skip the confirmation prompt

forgejs gh:protect --dry-run              # preview first
forgejs gh:protect --yes                  # requires PR review + passing CI/security checks before merge,
                                           # blocks force-pushes and branch deletion
```

<br/>

## ❓ FAQ / Troubleshooting

**`npm install` warns about blocked install scripts.** Some dependencies (native
addons like `better-sqlite3`, or `esbuild`) run a postinstall script to fetch/compile a
binary. If your environment restricts install scripts (`npm config set ignore-scripts`,
or a project-level `allowScripts` allowlist), that binary never gets built and the
driver fails at boot with "Could not locate the bindings file" - run
`npm install-scripts ls` to see what's blocked and approve what you actually need.

**`forgejs dev` only starts the API, no web server.** Either this project was scaffolded
with `--api-only` (expected - there's no `apps/web` to start), or `apps/web` was deleted
some other way. `forgejs info` shows whether a project has a web app.

**A scaffolded project's `.env.example` still has `DB_PASSWORD=postgres` / an insecure
default secret.** That's intentional for local dev - the same insecure defaults are
what `forgejs audit` checks for and fails on. Set real values in `.env` (not
`.env.example`, which is meant to be committed) before deploying.

**`forgejs gh:protect`'s default `--checks` don't match a real PR.** GitHub only lets a
check name be required once it's actually reported a status at least once. The defaults
(`api`, `web`, `security`) match this project's own `ci.yml` job ids - a different
project's CI job names (or a renamed job) need `--checks` with the real names, seen on
an actual PR.

**Can I rename `apps/api` or `apps/web`?** Nothing stops you by hand, but the CLI's
generators (`make:controller`, `make:route`, ...) and the `@api/*` web-side path alias
assume the default layout. Renaming is unsupported, not merely undocumented.

**Does `forgejs new` overwrite an existing directory?** No - it refuses and exits
non-zero if the target directory already exists, so it's always safe to run from a
script.

<br/>

<div align="center">

[![Typing SVG](https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=20&pause=1500&color=94A3B8&center=true&vCenter=true&width=600&lines=Made+for+building+full-stack+apps+fast.;MIT+licensed.+Star+it+if+it+saved+you+time+%E2%AD%90)](https://git.io/typing-svg)

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:334155,100:0f172a&height=120&section=footer&animation=fadeIn" width="100%" alt="footer" />

</div>
