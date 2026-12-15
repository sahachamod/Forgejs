# ForgeJS

A Laravel-inspired, opinionated full-stack framework: a Fastify API with a Laravel-style
folder structure, a React + Tailwind frontend, SQL or NoSQL out of the box, and a CLI
that scaffolds all of it plus 20 prebuilt, mobile-responsive Tailwind components.

## What you get

- **`forgejs new <app>`** - scaffolds a Fastify API (`app/controllers`, `app/middleware`,
  `app/models`, `app/services`, `routes`, `database`) and a React + Vite + Tailwind
  frontend as one npm workspace.
- **SQL or NoSQL, chosen at setup**: PostgreSQL, MySQL, or SQLite via Knex, or MongoDB via
  Mongoose (`--db postgres|mysql|sqlite|mongodb|none`). `make:model` generates the right
  kind of model for whichever driver the project uses.
- **Artisan-style generators**: `make:controller`, `make:middleware`, `make:model`,
  `make:service`, `make:route` (auto-wires into `routes/index.ts`), `make:migration`,
  `make:seeder`.
- **Database commands**: `db:migrate`, `db:rollback`, `db:seed`.
- **20 prebuilt Tailwind components**, mobile-responsive by default: Navbar, Sidebar,
  Footer, Breadcrumb, Button, Input, Dropdown, Card, Modal, Tabs, Accordion, Alert, Badge,
  Toast, Spinner, Tooltip, Avatar, Table, Pagination, StatCard - installed one at a time
  with `ui:add <name>`, removed with `ui:remove <name>`, browsed with `ui:list`.
- **`forgejs dev`** - runs the API and the web app together with prefixed, color-coded logs.
- **`forgejs info`** - shows a project's configured driver and installed components.

## Repo layout

```
packages/
  cli/
    src/              CLI source (TypeScript)
    templates/
      project/        the scaffold forgejs new copies (apps/api + apps/web)
      db-drivers/      per-driver config/database.ts, knexfile.cjs, deps, env vars
      components/      the 20 prebuilt Tailwind components + registry.json
      scripts/         helper scripts shipped with the CLI (seeder runner)
```

## Developing the CLI

```bash
cd packages/cli
npm install
npm run build        # tsup -> dist/index.js
node bin/forgejs.js --help
```

## Using it to scaffold a project

```bash
node packages/cli/bin/forgejs.js new my-app --db sqlite
cd my-app
npm install
forgejs dev
```

(Once published, this becomes `npx forgejs new my-app`.)
