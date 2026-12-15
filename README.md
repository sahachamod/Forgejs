<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:0f172a,100:334155&height=220&section=header&text=ForgeJS&fontSize=70&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=Fastify%20%2B%20React%20%2B%20Tailwind%2C%20scaffolded%20in%20seconds&descAlignY=58&descSize=18" width="100%" alt="ForgeJS banner" />

<br/>

[![Typing SVG](https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=22&pause=1200&color=38BDF8&center=true&vCenter=true&width=700&lines=forgejs+new+my-app+--db+sqlite;forgejs+make%3Acontroller+Post;forgejs+ui%3Aadd+navbar+sidebar+button;forgejs+dev)](https://git.io/typing-svg)

<p>
  <img src="https://img.shields.io/badge/API-Fastify-black?style=for-the-badge&logo=fastify&logoColor=white" alt="Fastify" />
  <img src="https://img.shields.io/badge/Frontend-React-20232a?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Styling-TailwindCSS-0f172a?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8" alt="Tailwind" />
  <img src="https://img.shields.io/badge/Language-TypeScript-3178c6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
</p>

<p>
  <img src="https://img.shields.io/badge/SQL-Postgres%20%7C%20MySQL%20%7C%20SQLite-4479A1?style=flat-square&logo=postgresql&logoColor=white" alt="SQL drivers" />
  <img src="https://img.shields.io/badge/NoSQL-MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white" alt="MongoDB driver" />
  <img src="https://img.shields.io/badge/Components-20%20prebuilt-f97316?style=flat-square" alt="20 components" />
  <img src="https://img.shields.io/badge/License-MIT-22c55e?style=flat-square" alt="MIT License" />
</p>
<p>
  <a href="https://www.npmjs.com/package/@sahan_chamod/forgejs"><img src="https://img.shields.io/npm/v/@sahan_chamod/forgejs?style=flat-square&color=cb3837&logo=npm&label=npm" alt="npm version" /></a>
</p>

**An opinionated full-stack framework** — a Fastify API with a structured, convention-based
folder layout, a React + Tailwind frontend, SQL or NoSQL out of the box, and a CLI that
scaffolds all of it plus **20 prebuilt, mobile-responsive Tailwind components**.

</div>

<br/>

## ✨ What you get

| | |
|---|---|
| 🏗️ **`forgejs new <app>`** | Scaffolds a Fastify API (`app/Http/Controllers`, `Middleware`, `Models`, `Services`, `Events`/`Listeners`, `Jobs`, `Policies`, `routes`, `database`) and a React + Vite + Tailwind frontend as one npm workspace. |
| 🗄️ **SQL or NoSQL, chosen at setup** | PostgreSQL, MySQL, or SQLite via Knex — or MongoDB via Mongoose (`--db postgres\|mysql\|sqlite\|mongodb\|none`). `make:model` generates the right kind of model for whichever driver the project uses; SQL models get `hasMany`/`belongsTo`/`hasOne` relation helpers for free. |
| 🔐 **Auth, built in** | `--auth session\|jwt`, argon2id password hashing (timing-safe, enumeration-resistant login), CSRF on every mutating auth route, RBAC (`requireRole`/`requirePermission`, granted via `forgejs user:role`), audit logging on every sensitive action, refresh-token revocation on logout, SSO via OIDC (Authorization Code + PKCE, "Continue with SSO"), and `make:auth-pages` for ready-made SignUp/SignIn screens. |
| 🛡️ **Production hardening, by default** | Helmet security headers, rate limiting, schema validation, a unified error shape, an allowlisted CORS origin (required, not defaulted, in production), OpenAPI docs at `/docs` (off by default in production), sanitized CLI inputs, path-traversal-safe storage, Redis-backed sessions (scale past one instance), Vitest, Docker + CI — all wired in, no opt-in required. |
| 🔗 **Supply-chain attestation** | CI fails the build on a high/critical vulnerability in a production dependency, generates a CycloneDX SBOM on every run, CodeQL static analysis on push/PR/weekly, and Dependabot for npm + GitHub Actions — all wired into every scaffolded project's `.github/`. |
| 📈 **Observability, built in** | Prometheus metrics at `/metrics`, OpenTelemetry distributed tracing over OTLP, and Sentry-style error tracking — all inert until you point them at a collector/DSN, zero config to turn on. |
| ⚙️ **App-layer building blocks** | A BullMQ + Redis job queue (retries, backoff, dead-letter), in-process events/listeners, policies + a `Gate.authorize()`, a Redis-backed cache, mail (log/SMTP), and local file storage — each a few lines, not a new framework to learn. |
| ⚡ **Code generators** | `make:controller`, `make:middleware`, `make:model`, `make:service`, `make:request`, `make:job`, `make:event`, `make:listener`, `make:policy`, `make:route` (auto-wires into `routes/index.ts`), `make:migration`, `make:seeder`. |
| 🌱 **Database commands** | `db:migrate`, `db:rollback`, `db:seed`. |
| 🎨 **20 prebuilt Tailwind components** | Mobile-responsive by default — install one at a time with `ui:add <name>`, remove with `ui:remove <name>`, browse with `ui:list`. |
| 🚀 **`forgejs dev`** | Runs the API and the web app together with prefixed, color-coded logs. |
| 🔍 **`forgejs info`** | Shows a project's configured driver and installed components. |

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

<br/>

## 🧩 The 20 components

<div align="center">

| Layout | Forms | Surfaces | Feedback | Data display |
|:---:|:---:|:---:|:---:|:---:|
| Navbar | Button | Card | Alert | Avatar |
| Sidebar | Input | Modal | Badge | Table |
| Footer | Dropdown | Tabs | Toast | Pagination |
| Breadcrumb | | Accordion | Spinner / Tooltip | StatCard |

</div>

```bash
forgejs ui:list              # browse all 20
forgejs ui:add navbar sidebar button card modal
forgejs ui:remove sidebar
```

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

## 📂 Repo layout

```
packages/
  cli/
    src/               CLI source (TypeScript)
    templates/
      project/         the scaffold forgejs new copies (apps/api + apps/web)
      db-drivers/      per-driver config/database.ts, knexfile.cjs, deps, env vars
      components/      the 20 prebuilt Tailwind components + registry.json
      scripts/         helper scripts shipped with the CLI (seeder runner)
```

<br/>

## 🛠️ Developing the CLI

```bash
cd packages/cli
npm install
npm run build        # tsup -> dist/index.js
node bin/forgejs.js --help
```

<br/>

## 📋 Command reference

| Command | What it does |
|---|---|
| `new <app>` | Scaffold a new app (`--db`, `--auth`, `--no-install`) |
| `dev` | Run the API and web app together |
| `make:controller <name>` | New controller |
| `make:middleware <name>` | New middleware |
| `make:model <name>` | New model (driver-aware, with relation helpers on SQL drivers) |
| `make:service <name>` | New service |
| `make:request <name>` | New route validation schema |
| `make:job <name>` | New background job, registered with the queue |
| `make:event <name>` | New domain event |
| `make:listener <name> --on <Event>` | New listener, wired to an event |
| `make:policy <name>` | New authorization policy |
| `make:route <name>` | New resource route, auto-registered |
| `make:migration <name>` | New Knex migration |
| `make:seeder <name>` | New seeder |
| `make:auth <session\|jwt>` | Add an auth strategy to an existing project |
| `make:auth-pages` | Add SignUp/SignIn pages at `/sign-up` and `/sign-in` |
| `user:role <email> <role>` | Grant an RBAC role to a user |
| `db:migrate` / `db:rollback` | Run / undo migrations |
| `db:seed [name]` | Run seeders |
| `ui:list` / `ui:add <names...>` / `ui:remove <names...>` | Browse / install / remove components |
| `info` | Show project config and installed components |

<br/>

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:334155,100:0f172a&height=120&section=footer" width="100%" alt="footer" />

Made for building full-stack apps fast. **MIT licensed.**

</div>
