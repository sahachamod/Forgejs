# __APP_NAME__

Built with **ForgeJS** - a Laravel-style folder structure on top of Fastify (API) and React + Tailwind (web).

## Structure

```
apps/
  api/   Fastify backend (app/controllers, app/middleware, app/models, app/services, routes, database)
  web/   React + Vite + Tailwind frontend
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
forgejs make:route posts --controller=Post
forgejs make:migration create_posts_table
forgejs make:seeder Post

forgejs db:migrate
forgejs db:seed
forgejs db:rollback

forgejs ui:list
forgejs ui:add navbar sidebar
forgejs ui:remove sidebar

forgejs info
```
