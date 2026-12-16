import { Link, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { Logo } from "../components/Logo";

const SIDEBAR = [
  {
    group: "Getting Started",
    items: [
      { id: "introduction", label: "Introduction" },
      { id: "installation", label: "Installation" },
      { id: "project-structure", label: "Project Structure" },
      { id: "running-the-app", label: "Running the App" },
    ],
  },
  {
    group: "Core Concepts",
    items: [
      { id: "database", label: "Database" },
      { id: "authentication", label: "Authentication" },
      { id: "controllers-routes", label: "Controllers & Routes" },
      { id: "models", label: "Models" },
      { id: "middleware", label: "Middleware" },
      { id: "services", label: "Services" },
    ],
  },
  {
    group: "Advanced",
    items: [
      { id: "events-listeners", label: "Events & Listeners" },
      { id: "jobs-queues", label: "Jobs & Queues" },
      { id: "policies-authorization", label: "Policies & Authorization" },
    ],
  },
  {
    group: "Frontend",
    items: [
      { id: "ui-components", label: "UI Components" },
      { id: "page-templates", label: "Page Templates" },
      { id: "3d-components", label: "3D Components" },
      { id: "database-designer", label: "Database Designer" },
    ],
  },
  {
    group: "Production",
    items: [
      { id: "testing", label: "Testing" },
      { id: "production-audit", label: "Production Audit" },
      { id: "deployment", label: "Deployment" },
      { id: "cli-reference", label: "CLI Reference" },
    ],
  },
];

function ScrollToHash() {
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) {
      setTimeout(() => {
        const el = document.querySelector(hash);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } else {
      window.scrollTo(0, 0);
    }
  }, [hash]);
  return null;
}

function CodeBlock({ children, title }: { children: string; title?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard.writeText(children);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="group relative mt-3 rounded-xl border border-slate-200">
      {title && (
        <div className="border-b border-slate-200 bg-slate-50 px-4 py-1.5 text-xs font-medium text-slate-500">{title}</div>
      )}
      <button onClick={copy} className="absolute right-3 top-2 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-xs text-slate-400 opacity-0 transition hover:text-slate-700 group-hover:opacity-100">
        {copied ? "Copied!" : "Copy"}
      </button>
      <pre className="bg-slate-50 p-4 font-mono text-[13px] leading-relaxed text-slate-700" style={{ overflow: "hidden" }}>{children}</pre>
    </div>
  );
}

function Ic({ children }: { children: string }) {
  return <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[13px] text-slate-700">{children}</code>;
}

function InfoBox({ type, children }: { type: "tip" | "warning"; children: React.ReactNode }) {
  const styles = {
    tip: "border-slate-300 bg-slate-50 text-slate-700",
    warning: "border-slate-300 bg-slate-50 text-slate-700",
  };
  const labels = { tip: "TIP", warning: "WARNING" };
  return (
    <div className={`mt-3 rounded-xl border p-4 ${styles[type]}`}>
      <p className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-400">{labels[type]}</p>
      <p className="text-sm leading-relaxed">{children}</p>
    </div>
  );
}

const noScrollbar: React.CSSProperties = {
  overflow: "auto",
  scrollbarWidth: "none",
  msOverflowStyle: "none",
};

export default function Docs() {
  const [active, setActive] = useState("introduction");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) setActive(hash.slice(1));
  }, [hash]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(e.target.id);
        }
      },
      { rootMargin: "-60px 0px -70% 0px" }
    );
    for (const s of SIDEBAR) {
      for (const item of s.items) {
        const el = document.getElementById(item.id);
        if (el) observer.observe(el);
      }
    }
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <style>{`*::-webkit-scrollbar{display:none}`}</style>
      <div className="min-h-screen bg-white" style={{ overflow: "hidden" }}>
        <ScrollToHash />

        {/* header */}
        <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
          <div className="flex items-center justify-between px-4 py-2">
            <Link to="/" className="flex items-center gap-2.5">
              <Logo className="h-7 w-7" />
              <span className="text-lg font-bold tracking-tight text-slate-900">__APP_NAME__</span>
            </Link>
            <div className="flex items-center gap-6">
              <Link to="/guide" className="hidden text-sm font-medium text-slate-900 sm:inline">Docs</Link>
              <Link to="/reference" className="hidden text-sm text-slate-500 hover:text-slate-900 sm:inline">API</Link>
              <Link to="/components" className="hidden text-sm text-slate-500 hover:text-slate-900 sm:inline">Components</Link>
              <a href="https://github.com/sahachamod/Forgejs" target="_blank" rel="noreferrer" className="text-sm font-medium text-slate-500 hover:text-slate-900">
                GitHub &#8599;
              </a>
              <button onClick={() => setSidebarOpen(!sidebarOpen)} className="rounded-lg border border-slate-200 p-1.5 text-slate-500 lg:hidden">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path d="M4 6h16M4 12h16M4 18h16" strokeLinecap="round" /></svg>
              </button>
            </div>
          </div>
        </header>

        <div className="flex" style={{ height: "calc(100vh - 49px)" }}>
          {/* sidebar */}
          <aside className={`${sidebarOpen ? "block" : "hidden"} fixed inset-y-0 left-0 z-40 w-56 border-r border-slate-200 bg-white pt-[49px] lg:static lg:block lg:w-56 lg:shrink-0`}>
            <nav className="h-full py-4 pl-4 pr-3" style={noScrollbar}>
              {SIDEBAR.map((section) => (
                <div key={section.group} className="mb-4">
                  <h5 className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    {section.group}
                  </h5>
                  <ul className="space-y-px">
                    {section.items.map((item) => (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          onClick={() => setSidebarOpen(false)}
                          className={`block rounded-lg px-2.5 py-1 text-[13px] transition-colors ${
                            active === item.id
                              ? "bg-slate-50 font-semibold text-slate-900"
                              : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                          }`}
                        >
                          {item.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </nav>
          </aside>

          {sidebarOpen && <div className="fixed inset-0 z-30 bg-black/20 lg:hidden" onClick={() => setSidebarOpen(false)} />}

          {/* content */}
          <main className="flex-1 px-6 py-6 lg:px-10" style={noScrollbar}>

            {/* ───── Introduction ───── */}
            <section id="introduction" className="scroll-mt-14">
              <h1 className="text-3xl font-bold tracking-tight text-slate-900">Documentation</h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                ForgeJS is a full-stack TypeScript framework that scaffolds production-ready monorepo projects in seconds. It pairs a <span className="font-semibold text-slate-700">Fastify</span> API backend with a <span className="font-semibold text-slate-700">React + Tailwind CSS</span> frontend, following a Laravel-inspired architecture with controllers, models, services, middleware, events, jobs, and policies. Every layer is typed end-to-end, every generator wires files into the right directory, and the CLI handles database setup, authentication, UI components, security audits, and CI/CD scaffolding out of the box.
              </p>
              <div className="mt-4 rounded-xl border border-slate-200 p-4">
                <h3 className="text-sm font-semibold text-slate-900">What you get out of the box</h3>
                <ul className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
                  {[
                    "Fastify API with TypeScript",
                    "React + Tailwind CSS frontend",
                    "116 prebuilt UI components",
                    "103 ThreeUI 3D components (opt-in)",
                    "Visual Database Designer with ERD",
                    "10 ready-made page templates",
                    "PostgreSQL / MySQL / SQLite / MongoDB",
                    "JWT or session authentication",
                    "RBAC & authorization policies",
                    "20+ code generators",
                    "Events, listeners & jobs",
                    "Docker & CI/CD ready",
                    "OpenAPI / Swagger docs",
                    "Security audit command",
                    "GitHub branch protection",
                  ].map((f) => (
                    <li key={f} className="flex items-start gap-1.5 text-[13px] text-slate-500">
                      <svg className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* ───── Installation ───── */}
            <section id="installation" className="mt-10 scroll-mt-14">
              <h2 className="text-2xl font-bold text-slate-900">Installation</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                ForgeJS is distributed as an npm package. You run a single command and the CLI walks you through database, authentication, and project configuration interactively. No global install is required — <Ic>npx</Ic> fetches the latest version automatically.
              </p>
              <h3 className="mt-4 text-sm font-semibold text-slate-900">Prerequisites</h3>
              <ul className="mt-1.5 ml-4 list-disc space-y-0.5 text-sm text-slate-500">
                <li><span className="font-semibold text-slate-700">Node.js 18+</span> — required for native ES module support and the fetch API used internally.</li>
                <li><span className="font-semibold text-slate-700">npm, yarn, or pnpm</span> — any package manager works; the CLI detects which one you have and uses it for installs.</li>
                <li><span className="font-semibold text-slate-700">Docker</span> (optional) — if you pick Postgres or MySQL, you can spin up the database with the included <Ic>compose.yaml</Ic>.</li>
              </ul>
              <h3 className="mt-4 text-sm font-semibold text-slate-900">Create a project</h3>
              <CodeBlock>{`npx @sahan_chamod/forgejs new my-app`}</CodeBlock>
              <p className="mt-3 text-sm text-slate-500">The interactive prompts let you pick your stack. You can also pass flags to skip the prompts entirely:</p>
              <div className="mt-3 rounded-xl border border-slate-200 text-sm">
                <table className="w-full text-left">
                  <thead className="bg-slate-50"><tr><th className="px-4 py-2 font-semibold text-slate-700">Flag</th><th className="px-4 py-2 font-semibold text-slate-700">Description</th><th className="px-4 py-2 font-semibold text-slate-700">Default</th></tr></thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr><td className="px-4 py-1.5 font-mono text-xs text-slate-700">--db</td><td className="px-4 py-1.5 text-slate-500">postgres, mysql, sqlite, mongodb, or none</td><td className="px-4 py-1.5 text-slate-400">interactive</td></tr>
                    <tr><td className="px-4 py-1.5 font-mono text-xs text-slate-700">--auth</td><td className="px-4 py-1.5 text-slate-500">jwt or session</td><td className="px-4 py-1.5 text-slate-400">interactive</td></tr>
                    <tr><td className="px-4 py-1.5 font-mono text-xs text-slate-700">--no-install</td><td className="px-4 py-1.5 text-slate-500">Skip running npm install after scaffolding</td><td className="px-4 py-1.5 text-slate-400">false</td></tr>
                    <tr><td className="px-4 py-1.5 font-mono text-xs text-slate-700">--no-git</td><td className="px-4 py-1.5 text-slate-500">Skip git init and initial commit</td><td className="px-4 py-1.5 text-slate-400">false</td></tr>
                  </tbody>
                </table>
              </div>
              <h3 className="mt-4 text-sm font-semibold text-slate-900">Install dependencies</h3>
              <p className="mt-1.5 text-sm text-slate-500">If you passed <Ic>--no-install</Ic>, you need to install manually:</p>
              <CodeBlock>{`cd my-app
npm install`}</CodeBlock>
              <InfoBox type="tip">The scaffolded project is a Turborepo monorepo. Running <Ic>npm install</Ic> at the root installs dependencies for both the API and web apps via workspaces.</InfoBox>
            </section>

            {/* ───── Project Structure ───── */}
            <section id="project-structure" className="mt-10 scroll-mt-14">
              <h2 className="text-2xl font-bold text-slate-900">Project Structure</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                ForgeJS follows a Laravel-inspired directory structure. The API uses a layered architecture — controllers handle HTTP, services contain business logic, models manage data, and middleware handles cross-cutting concerns. The frontend is a standard React app with pages, components, hooks, and state management separated cleanly.
              </p>
              <CodeBlock>{`my-app/
├── apps/
│   ├── api/                           # Fastify backend
│   │   └── src/
│   │       ├── app/
│   │       │   ├── Http/
│   │       │   │   ├── Controllers/   # Handle HTTP requests
│   │       │   │   ├── Middleware/     # Auth, CORS, rate-limit
│   │       │   │   └── Requests/      # Input validation schemas
│   │       │   ├── Models/            # Database models (Knex/Mongoose)
│   │       │   ├── Services/          # Reusable business logic
│   │       │   ├── Actions/           # Single-purpose operations
│   │       │   ├── DTOs/              # Data transfer objects
│   │       │   ├── Events/            # Domain event definitions
│   │       │   ├── Listeners/         # React to events
│   │       │   ├── Jobs/              # Background tasks (BullMQ)
│   │       │   ├── Policies/          # Authorization rules
│   │       │   ├── Repositories/      # Data access abstraction
│   │       │   └── Resources/         # Response transformers
│   │       ├── config/                # App, DB, auth config
│   │       ├── database/
│   │       │   ├── migrations/        # Schema changes
│   │       │   └── seeders/           # Sample data
│   │       ├── plugins/               # Fastify plugins
│   │       ├── routes/                # Route definitions
│   │       └── observability/         # Logging & tracing
│   └── web/                           # React frontend
│       └── src/
│           ├── components/ui/         # Installed UI components
│           ├── pages/                 # Route-level page components
│           ├── hooks/                 # Custom React hooks
│           ├── layouts/               # Page layout wrappers
│           ├── services/              # API client services
│           └── stores/                # State management
├── compose.yaml                       # Docker Compose for DB
├── Dockerfile                         # Production container
├── turborepo.json                     # Monorepo task config
└── forgejs.config.json                # CLI configuration`}</CodeBlock>
              <p className="mt-3 text-sm text-slate-500">
                Every generator command (<Ic>forgejs make:controller</Ic>, <Ic>forgejs make:model</Ic>, etc.) places files in the correct directory automatically. You never have to manually create folders or wire imports.
              </p>
            </section>

            {/* ───── Running the App ───── */}
            <section id="running-the-app" className="mt-10 scroll-mt-14">
              <h2 className="text-2xl font-bold text-slate-900">Running the App</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                The <Ic>forgejs dev</Ic> command starts both the API server and the React dev server in parallel, with hot module replacement on both sides. Changes to your backend routes or frontend components are reflected instantly without restarting.
              </p>
              <CodeBlock>{`forgejs dev`}</CodeBlock>
              <p className="mt-3 text-sm text-slate-500">Default ports:</p>
              <ul className="mt-1.5 ml-4 list-disc space-y-0.5 text-sm text-slate-500">
                <li><span className="font-semibold text-slate-700">API</span> — <Ic>http://localhost:4000</Ic> (Fastify with auto-reload via tsx)</li>
                <li><span className="font-semibold text-slate-700">Web</span> — <Ic>http://localhost:5173</Ic> (Vite dev server with HMR)</li>
                <li><span className="font-semibold text-slate-700">Swagger</span> — <Ic>http://localhost:4000/docs</Ic> (auto-generated OpenAPI UI)</li>
              </ul>
              <p className="mt-3 text-sm text-slate-500">
                The Vite dev server proxies <Ic>/api</Ic> requests to the Fastify backend, so your frontend can call <Ic>fetch("/api/v1/users")</Ic> without CORS issues during development. In production, both apps are built to static assets and can be deployed independently or together via Docker.
              </p>
              <CodeBlock>{`forgejs info    # Show project name, database, auth strategy, installed components`}</CodeBlock>
            </section>

            {/* ───── Database ───── */}
            <section id="database" className="mt-10 scroll-mt-14">
              <h2 className="text-2xl font-bold text-slate-900">Database</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                ForgeJS supports four databases out of the box. For SQL databases (PostgreSQL, MySQL, SQLite), it uses <span className="font-semibold text-slate-700">Knex.js</span> as the query builder with a migration and seeder system. For MongoDB, it uses <span className="font-semibold text-slate-700">Mongoose</span> with schema definitions and model factories. The database driver is selected during project creation and all configuration is centralized in a single config file.
              </p>
              <h3 className="mt-4 text-sm font-semibold text-slate-900">Configuration</h3>
              <p className="mt-1.5 text-sm text-slate-500">Database credentials are read from environment variables. You can use a connection URL or individual fields:</p>
              <CodeBlock title=".env">{`# Option 1: Connection URL (recommended for production)
DATABASE_URL=postgres://user:pass@localhost:5432/myapp

# Option 2: Individual fields
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=secret
DB_NAME=myapp`}</CodeBlock>
              <p className="mt-3 text-sm text-slate-500">
                The connection configuration lives in <Ic>apps/api/src/config/database.ts</Ic>. It reads from environment variables and exports a Knex or Mongoose connection instance that the rest of the application imports.
              </p>
              <h3 className="mt-4 text-sm font-semibold text-slate-900">Migrations</h3>
              <p className="mt-1.5 text-sm text-slate-500">
                Migrations are version-controlled schema changes. Each migration has an <Ic>up</Ic> method (apply the change) and a <Ic>down</Ic> method (reverse it). They run in timestamp order so your team stays in sync.
              </p>
              <CodeBlock>{`forgejs db:migrate              # Run all pending migrations
forgejs db:migrate --rollback   # Undo the last batch of migrations
forgejs db:migrate --fresh      # Drop all tables and re-run everything`}</CodeBlock>
              <h3 className="mt-4 text-sm font-semibold text-slate-900">Seeders</h3>
              <p className="mt-1.5 text-sm text-slate-500">
                Seeders populate your database with test data. They are useful for development and staging environments. Each seeder is a file in <Ic>database/seeders/</Ic> that exports a <Ic>run</Ic> function.
              </p>
              <CodeBlock>{`forgejs db:seed                 # Run all seeders`}</CodeBlock>
              <InfoBox type="warning">Never commit your <Ic>.env</Ic> file to version control. The scaffolded project includes a <Ic>.env.example</Ic> template that documents every variable without real values.</InfoBox>
            </section>

            {/* ───── Authentication ───── */}
            <section id="authentication" className="mt-10 scroll-mt-14">
              <h2 className="text-2xl font-bold text-slate-900">Authentication</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                ForgeJS provides a complete authentication system that generates everything you need: a User model, login and register controllers, auth middleware, password hashing with bcrypt, role-based access control, and ready-to-use React sign-in and sign-up pages. You choose between two strategies depending on your app type.
              </p>
              <CodeBlock>{`forgejs auth:add`}</CodeBlock>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 p-4">
                  <h4 className="font-semibold text-slate-900">Session-based</h4>
                  <p className="mt-1.5 text-[13px] text-slate-500">Best for traditional web apps where the browser stores a session cookie. Sessions are stored server-side in Redis for horizontal scaling.</p>
                  <ul className="mt-2 ml-4 list-disc space-y-0.5 text-[13px] text-slate-500">
                    <li>HttpOnly cookies (XSS-safe)</li>
                    <li>Redis-backed session store</li>
                    <li>CSRF protection built in</li>
                    <li>RBAC middleware for role checks</li>
                  </ul>
                </div>
                <div className="rounded-xl border border-slate-200 p-4">
                  <h4 className="font-semibold text-slate-900">JWT (JSON Web Tokens)</h4>
                  <p className="mt-1.5 text-[13px] text-slate-500">Best for SPAs, mobile apps, and APIs where the client stores tokens. Uses short-lived access tokens with long-lived refresh tokens.</p>
                  <ul className="mt-2 ml-4 list-disc space-y-0.5 text-[13px] text-slate-500">
                    <li>Stateless — no server-side storage</li>
                    <li>Access token (15 min) + refresh token (7 days)</li>
                    <li>Token rotation on refresh</li>
                    <li>RBAC middleware for role checks</li>
                  </ul>
                </div>
              </div>
              <p className="mt-3 text-sm text-slate-500">
                Both strategies generate the same set of files: a <Ic>User</Ic> model, <Ic>AuthController</Ic> with login/register/logout handlers, <Ic>AuthMiddleware</Ic> for protecting routes, <Ic>RbacMiddleware</Ic> for role-based access, password hashing utilities, audit logging, and frontend <Ic>SignIn</Ic> / <Ic>SignUp</Ic> React pages with form validation. Optional SSO via OIDC with PKCE flow is also available for enterprise setups.
              </p>
              <CodeBlock title="Protecting a route">{`// Apply auth middleware to any route
app.get("/api/v1/profile", {
  preHandler: [AuthMiddleware],
  handler: profileController.show,
});

// Require a specific role
app.delete("/api/v1/users/:id", {
  preHandler: [AuthMiddleware, RbacMiddleware("admin")],
  handler: userController.destroy,
});`}</CodeBlock>
            </section>

            {/* ───── Controllers & Routes ───── */}
            <section id="controllers-routes" className="mt-10 scroll-mt-14">
              <h2 className="text-2xl font-bold text-slate-900">Controllers &amp; Routes</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                Controllers are the entry point for HTTP requests. Each controller is a class with methods that correspond to CRUD operations — <Ic>index</Ic> (list), <Ic>show</Ic> (get one), <Ic>store</Ic> (create), <Ic>update</Ic> (modify), and <Ic>destroy</Ic> (delete). Controllers should be thin: they receive the request, delegate to a service or model, and return a response.
              </p>
              <CodeBlock>{`forgejs make:controller Post`}</CodeBlock>
              <p className="mt-3 text-sm text-slate-500">This generates <Ic>app/Http/Controllers/Api/V1/PostController.ts</Ic> with all five CRUD methods:</p>
              <CodeBlock title="PostController.ts">{`import { FastifyRequest, FastifyReply } from "fastify";

export class PostController {
  async index(req: FastifyRequest, reply: FastifyReply) {
    // List all posts — typically delegates to PostService.getAll()
    return reply.send({ data: [] });
  }

  async show(req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    // Get a single post by ID
    return reply.send({ data: { id: req.params.id } });
  }

  async store(req: FastifyRequest, reply: FastifyReply) {
    // Create a new post from the request body
    return reply.status(201).send({ data: req.body });
  }

  async update(req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    // Update an existing post
    return reply.send({ data: { id: req.params.id, ...req.body as object } });
  }

  async destroy(req: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) {
    // Delete a post
    return reply.status(204).send();
  }
}`}</CodeBlock>
              <h3 className="mt-4 text-sm font-semibold text-slate-900">Registering routes</h3>
              <p className="mt-1.5 text-sm text-slate-500">
                Routes map HTTP methods and paths to controller methods. All routes are defined in <Ic>routes/index.ts</Ic>. ForgeJS uses Fastify's native routing — no magic, no decorators, just explicit function calls.
              </p>
              <CodeBlock title="routes/index.ts">{`import { FastifyInstance } from "fastify";
import { PostController } from "../app/Http/Controllers/Api/V1/PostController";

export default async function routes(app: FastifyInstance) {
  const posts = new PostController();

  app.get("/api/v1/posts",     posts.index);
  app.get("/api/v1/posts/:id", posts.show);
  app.post("/api/v1/posts",    posts.store);
  app.put("/api/v1/posts/:id", posts.update);
  app.delete("/api/v1/posts/:id", posts.destroy);
}`}</CodeBlock>
              <h3 className="mt-4 text-sm font-semibold text-slate-900">Request validation with JSON Schema</h3>
              <p className="mt-1.5 text-sm text-slate-500">
                Fastify validates request bodies, query strings, and parameters using JSON Schema. Invalid requests are rejected with a 400 error before your handler runs. These schemas also automatically generate your Swagger/OpenAPI documentation.
              </p>
              <CodeBlock>{`app.post("/api/v1/posts", {
  schema: {
    body: {
      type: "object",
      required: ["title", "content"],
      properties: {
        title:   { type: "string", minLength: 1, maxLength: 255 },
        content: { type: "string", minLength: 1 },
        tags:    { type: "array", items: { type: "string" } },
      },
    },
    response: {
      201: {
        type: "object",
        properties: {
          data: { type: "object" },
        },
      },
    },
  },
  handler: posts.store,
});`}</CodeBlock>
              <InfoBox type="tip">Every route with a schema definition automatically appears in your Swagger UI at <Ic>http://localhost:4000/docs</Ic>. You get interactive API documentation for free.</InfoBox>
            </section>

            {/* ───── Models ───── */}
            <section id="models" className="mt-10 scroll-mt-14">
              <h2 className="text-2xl font-bold text-slate-900">Models</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                Models represent database tables (SQL) or collections (MongoDB). They define the shape of your data and provide a typed interface for querying. ForgeJS generates both the model class and its corresponding migration file, so your schema and code stay in sync.
              </p>
              <CodeBlock>{`forgejs make:model Post`}</CodeBlock>
              <h3 className="mt-4 text-sm font-semibold text-slate-900">SQL model (Knex)</h3>
              <p className="mt-1.5 text-sm text-slate-500">
                SQL models extend a base <Ic>Model</Ic> class that provides common fields (id, timestamps) and query helpers. The <Ic>tableName</Ic> static property tells Knex which table this model maps to.
              </p>
              <CodeBlock title="app/Models/Post.ts">{`import { Model } from "../Model";

export class Post extends Model {
  static tableName = "posts";

  id!: number;
  title!: string;
  content!: string;
  userId!: number;
  createdAt!: Date;
  updatedAt!: Date;

  // Relationships
  static get relationMappings() {
    return {
      author: {
        relation: Model.BelongsToOneRelation,
        modelClass: User,
        join: { from: "posts.userId", to: "users.id" },
      },
    };
  }
}`}</CodeBlock>
              <h3 className="mt-4 text-sm font-semibold text-slate-900">MongoDB model (Mongoose)</h3>
              <p className="mt-1.5 text-sm text-slate-500">
                MongoDB models use Mongoose schemas with built-in validation, type casting, and population for references between collections.
              </p>
              <CodeBlock title="app/Models/Post.ts">{`import mongoose from "mongoose";

const postSchema = new mongoose.Schema({
  title:   { type: String, required: true, trim: true, maxlength: 255 },
  content: { type: String, required: true },
  userId:  { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  tags:    [{ type: String }],
  status:  { type: String, enum: ["draft", "published"], default: "draft" },
}, {
  timestamps: true,  // adds createdAt and updatedAt automatically
});

postSchema.index({ userId: 1, createdAt: -1 });

export const Post = mongoose.model("Post", postSchema);`}</CodeBlock>
            </section>

            {/* ───── Middleware ───── */}
            <section id="middleware" className="mt-10 scroll-mt-14">
              <h2 className="text-2xl font-bold text-slate-900">Middleware</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                Middleware functions run before your route handler. They are used for authentication, rate limiting, logging, CORS, request transformation, and any other cross-cutting concern. Each middleware is a Fastify preHandler hook that can either allow the request to continue or short-circuit with an error response.
              </p>
              <CodeBlock>{`forgejs make:middleware RateLimit`}</CodeBlock>
              <CodeBlock title="app/Http/Middleware/RateLimitMiddleware.ts">{`import { FastifyRequest, FastifyReply } from "fastify";

const requestCounts = new Map<string, { count: number; resetAt: number }>();

export async function RateLimitMiddleware(
  request: FastifyRequest,
  reply: FastifyReply
) {
  const ip = request.ip;
  const now = Date.now();
  const window = 60_000; // 1 minute
  const limit = 100;     // max requests per window

  const entry = requestCounts.get(ip);
  if (!entry || now > entry.resetAt) {
    requestCounts.set(ip, { count: 1, resetAt: now + window });
    return; // allowed
  }

  entry.count++;
  if (entry.count > limit) {
    return reply.status(429).send({ error: "Too many requests" });
  }
}`}</CodeBlock>
              <h3 className="mt-4 text-sm font-semibold text-slate-900">Applying middleware to routes</h3>
              <p className="mt-1.5 text-sm text-slate-500">
                Use the <Ic>preHandler</Ic> option to attach one or more middleware to any route. Middleware runs in array order — authentication first, then authorization, then rate limiting, etc.
              </p>
              <CodeBlock>{`app.get("/api/v1/admin/dashboard", {
  preHandler: [AuthMiddleware, RbacMiddleware("admin"), RateLimitMiddleware],
  handler: adminController.dashboard,
});`}</CodeBlock>
            </section>

            {/* ───── Services ───── */}
            <section id="services" className="mt-10 scroll-mt-14">
              <h2 className="text-2xl font-bold text-slate-900">Services</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                Services encapsulate reusable business logic that multiple controllers or jobs might need. They keep your controllers thin — a controller should only parse the request and return a response. Everything in between (validation, database queries, external API calls, calculations) belongs in a service. For one-off operations, use an <span className="font-semibold text-slate-700">Action</span> instead — a single-purpose class with one <Ic>execute</Ic> method.
              </p>
              <CodeBlock>{`forgejs make:service Payment
forgejs make:action CreateInvoice`}</CodeBlock>
              <CodeBlock title="app/Services/PaymentService.ts">{`import Stripe from "stripe";

export class PaymentService {
  private stripe: Stripe;

  constructor() {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);
  }

  async charge(userId: number, amount: number, currency = "usd") {
    // Create a payment intent, record the transaction, return confirmation
    const intent = await this.stripe.paymentIntents.create({
      amount: Math.round(amount * 100),
      currency,
      metadata: { userId: String(userId) },
    });
    return intent;
  }

  async refund(transactionId: string, reason?: string) {
    // Look up the original charge and issue a refund
    return this.stripe.refunds.create({
      payment_intent: transactionId,
      reason: reason as Stripe.RefundCreateParams.Reason,
    });
  }
}`}</CodeBlock>
              <CodeBlock title="app/Actions/CreateInvoiceAction.ts">{`export class CreateInvoiceAction {
  async execute(data: { userId: number; items: LineItem[] }) {
    // 1. Validate the line items
    // 2. Calculate totals and tax
    // 3. Create the invoice record
    // 4. Send notification email
    // Single responsibility — this action does one thing well
  }
}`}</CodeBlock>
            </section>

            {/* ───── Events & Listeners ───── */}
            <section id="events-listeners" className="mt-10 scroll-mt-14">
              <h2 className="text-2xl font-bold text-slate-900">Events &amp; Listeners</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                Events decouple side effects from your core logic. When something important happens (a user registers, an order is placed, a payment fails), you fire an event. Listeners subscribe to those events and handle the side effects — sending emails, updating analytics, triggering webhooks, logging audit trails. This keeps your services focused and makes it easy to add new reactions without modifying existing code.
              </p>
              <CodeBlock>{`forgejs make:event OrderPlaced
forgejs make:listener SendOrderConfirmation
forgejs make:listener UpdateInventory
forgejs make:listener NotifyWarehouse`}</CodeBlock>
              <CodeBlock title="app/Events/OrderPlaced.ts">{`export interface OrderPlacedPayload {
  orderId: number;
  userId: number;
  items: { productId: number; quantity: number }[];
  total: number;
}`}</CodeBlock>
              <CodeBlock title="Firing from a service">{`import { eventBus } from "../Events/Event";

// In your OrderService after successfully creating an order:
eventBus.emit("OrderPlaced", {
  orderId: order.id,
  userId: user.id,
  items: order.items,
  total: order.total,
});`}</CodeBlock>
              <CodeBlock title="app/Listeners/index.ts">{`import { eventBus } from "../Events/Event";
import { SendOrderConfirmation } from "./SendOrderConfirmation";
import { UpdateInventory } from "./UpdateInventory";
import { NotifyWarehouse } from "./NotifyWarehouse";

export function registerListeners() {
  eventBus.on("OrderPlaced", SendOrderConfirmation.handle);
  eventBus.on("OrderPlaced", UpdateInventory.handle);
  eventBus.on("OrderPlaced", NotifyWarehouse.handle);
  eventBus.on("UserRegistered", SendWelcomeEmail.handle);
  eventBus.on("PaymentFailed", AlertAdminTeam.handle);
}`}</CodeBlock>
            </section>

            {/* ───── Jobs & Queues ───── */}
            <section id="jobs-queues" className="mt-10 scroll-mt-14">
              <h2 className="text-2xl font-bold text-slate-900">Jobs &amp; Queues</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                Jobs handle work that should run in the background — sending emails, processing file uploads, generating reports, syncing with external APIs. They are powered by <span className="font-semibold text-slate-700">BullMQ</span> and <span className="font-semibold text-slate-700">Redis</span>, giving you reliable queuing with automatic retries, exponential backoff, priority levels, and dead-letter queues for failed jobs.
              </p>
              <CodeBlock>{`forgejs make:job ProcessUpload`}</CodeBlock>
              <CodeBlock title="app/Jobs/ProcessUploadJob.ts">{`import { Job } from "./Job";

export class ProcessUploadJob extends Job {
  static queue = "uploads";       // which queue to use
  static retries = 3;             // retry up to 3 times on failure
  static backoff = "exponential"; // 1s, 2s, 4s delay between retries

  async handle(data: { fileId: string; userId: number }) {
    // 1. Fetch the uploaded file from storage
    // 2. Validate file type and size
    // 3. Generate thumbnails / process the file
    // 4. Update the database record with the processed URL
    // 5. Notify the user that processing is complete
  }
}`}</CodeBlock>
              <CodeBlock title="Dispatching a job">{`import { Queue } from "bullmq";

const uploadQueue = new Queue("uploads", { connection: redisConfig });

// Dispatch from your controller or service:
await uploadQueue.add("ProcessUpload", {
  fileId: "abc123",
  userId: currentUser.id,
});`}</CodeBlock>
              <InfoBox type="tip">Jobs run in a separate worker process. Start the worker alongside your API with <Ic>forgejs dev</Ic> — it watches for changes and restarts automatically.</InfoBox>
            </section>

            {/* ───── Policies & Authorization ───── */}
            <section id="policies-authorization" className="mt-10 scroll-mt-14">
              <h2 className="text-2xl font-bold text-slate-900">Policies &amp; Authorization</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                Policies centralize authorization logic: "Can this user perform this action on this resource?" Instead of scattering <Ic>if (user.role === "admin")</Ic> checks throughout your code, you define all the rules in a policy class. The <span className="font-semibold text-slate-700">Gate</span> service provides a clean API to check and enforce these rules anywhere in your application.
              </p>
              <CodeBlock>{`forgejs make:policy Post`}</CodeBlock>
              <CodeBlock title="app/Policies/PostPolicy.ts">{`export class PostPolicy {
  // Anyone can view published posts
  canView(user: User | null, post: Post): boolean {
    if (post.status === "published") return true;
    return user?.id === post.userId; // authors can view their own drafts
  }

  // Only the author can update their post
  canUpdate(user: User, post: Post): boolean {
    return user.id === post.userId;
  }

  // Authors and admins can delete
  canDelete(user: User, post: Post): boolean {
    return user.id === post.userId || user.role === "admin";
  }

  // Only admins can feature posts on the homepage
  canFeature(user: User, _post: Post): boolean {
    return user.role === "admin";
  }
}`}</CodeBlock>
              <h3 className="mt-4 text-sm font-semibold text-slate-900">Using the Gate</h3>
              <p className="mt-1.5 text-sm text-slate-500">
                The Gate provides two methods: <Ic>Gate.allows()</Ic> returns a boolean, and <Ic>Gate.authorize()</Ic> throws a 403 Forbidden error if the check fails.
              </p>
              <CodeBlock>{`import { Gate } from "../Services/Gate";

// In your controller:
async update(req: FastifyRequest, reply: FastifyReply) {
  const post = await Post.findById(req.params.id);

  Gate.authorize("update", req.user, post);
  // If we get here, the user is authorized

  const updated = await PostService.update(post, req.body);
  return reply.send({ data: updated });
}`}</CodeBlock>
            </section>

            {/* ───── UI Components ───── */}
            <section id="ui-components" className="mt-10 scroll-mt-14">
              <h2 className="text-2xl font-bold text-slate-900">UI Components</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                ForgeJS includes <span className="font-semibold text-slate-700">116</span> prebuilt, mobile-responsive UI components built with React and Tailwind CSS across 8 categories. Every component is zero-dependency — no external UI library required. When you install a component, its source code is copied directly into your project at <Ic>apps/web/src/components/ui/</Ic>, so you own it completely and can customize every pixel.
              </p>
              <div className="mt-3 rounded-xl border border-slate-200 text-sm">
                <table className="w-full text-left">
                  <thead className="bg-slate-50"><tr><th className="px-4 py-2 font-semibold text-slate-700">Category</th><th className="px-4 py-2 font-semibold text-slate-700">Count</th><th className="px-4 py-2 font-semibold text-slate-700">Examples</th></tr></thead>
                  <tbody className="divide-y divide-slate-100">
                    {[
                      ["Layout", "15", "Navbar, Sidebar, Footer, Breadcrumb, MegaMenu, Container, Stack, Grid"],
                      ["Forms", "21", "Button, Input, Select, DatePicker, Combobox, TagsInput, PinInput, Slider"],
                      ["Surfaces", "11", "Card, Modal, Tabs, Drawer, Sheet, CommandPalette, HoverCard, Collapsible"],
                      ["Feedback", "15", "Alert, Toast, Spinner, Progress, Skeleton, Banner, Countdown, EmptyState"],
                      ["Data Display", "24", "Table, Avatar, Timeline, Calendar, KanbanColumn, PricingCard, FileTree"],
                      ["Utility", "9", "CopyButton, Kbd, CodeBlock, ThemeSwitcher, StepperForm, ScrollArea"],
                      ["Charts", "11", "BarChart, LineChart, AreaChart, DonutChart, PieChart, Heatmap, Sparkline"],
                      ["Pages", "10", "SignIn, SignUp, Landing, AdminDashboard, SuperAdminDashboard, UserProfile"],
                    ].map(([cat, count, examples]) => (
                      <tr key={cat}>
                        <td className="px-4 py-1.5 font-medium text-slate-700">{cat}</td>
                        <td className="px-4 py-1.5 text-slate-500">{count}</td>
                        <td className="px-4 py-1.5 text-slate-500">{examples}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <CodeBlock>{`forgejs ui:add navbar sidebar button card modal toast table
forgejs ui:remove sidebar
forgejs ui:list                    # Browse all 116 components with descriptions`}</CodeBlock>
              <p className="mt-3 text-sm text-slate-500">
                Visit the <Link to="/components" className="font-semibold text-slate-700 underline hover:text-slate-900">Component Gallery</Link> for live visual previews of every component with copy-paste install commands.
              </p>
            </section>

            {/* ───── Page Templates ───── */}
            <section id="page-templates" className="mt-10 scroll-mt-14">
              <h2 className="text-2xl font-bold text-slate-900">Page Templates</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                ForgeJS includes <span className="font-semibold text-slate-700">10 ready-made page templates</span> — full-page layouts for common app screens. Each template is a complete, styled React component with responsive design that you can install and customize.
              </p>
              <div className="mt-3 rounded-xl border border-slate-200 text-sm">
                <table className="w-full text-left">
                  <thead className="bg-slate-50"><tr><th className="px-4 py-2 font-semibold text-slate-700">Template</th><th className="px-4 py-2 font-semibold text-slate-700">Description</th></tr></thead>
                  <tbody className="divide-y divide-slate-100">
                    {[
                      ["signin", "Sign-in page with email/password form, social login buttons, remember me"],
                      ["signup", "Registration page with name, email, password, confirm password fields"],
                      ["forgotpassword", "Password reset request page with email input and instructions"],
                      ["landing", "Marketing landing page with hero, features, pricing, and CTA sections"],
                      ["admindashboard", "Admin panel with stats cards, charts, recent activity, and quick actions"],
                      ["superadmindashboard", "Extended admin with user management, system health, and audit logs"],
                      ["searchdashboard", "Search interface with filters, results list, and pagination"],
                      ["userprofile", "User profile page with avatar, details, settings, and activity history"],
                      ["navbardark", "Dark-themed navigation bar with logo, links, search, and user menu"],
                      ["dashboardsidebar", "Collapsible sidebar with icons, nested menu, and active state"],
                    ].map(([name, desc]) => (
                      <tr key={name}><td className="px-4 py-1.5 font-mono text-xs text-slate-700">{name}</td><td className="px-4 py-1.5 text-slate-500">{desc}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <CodeBlock>{`forgejs ui:add signin signup landing admindashboard
forgejs ui:add userprofile navbardark dashboardsidebar`}</CodeBlock>
              <InfoBox type="tip">Page templates are installed the same way as UI components — with <Ic>forgejs ui:add</Ic>. They land in <Ic>apps/web/src/components/ui/</Ic> and you can move them to <Ic>pages/</Ic> and wire them into your router.</InfoBox>
            </section>

            {/* ───── 3D Components ───── */}
            <section id="3d-components" className="mt-10 scroll-mt-14">
              <h2 className="text-2xl font-bold text-slate-900">3D Components (ThreeUI)</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                ForgeJS supports <span className="font-semibold text-slate-700">103 interactive Three.js components</span> via <a href="https://threeui.com" target="_blank" rel="noreferrer" className="font-semibold text-slate-700 underline hover:text-slate-900">ThreeUI</a> — an opt-in library of WebGL backgrounds, 3D buttons, visual effects, animated typography, and full 3D scenes. Install with a single CLI command.
              </p>
              <CodeBlock>{`forgejs ui:3d`}</CodeBlock>
              <p className="mt-3 text-sm text-slate-500">This command:</p>
              <ul className="mt-1.5 ml-4 list-disc space-y-0.5 text-sm text-slate-500">
                <li>Adds <Ic>@designcodeio/threeui</Ic> and <Ic>three</Ic> to your web app dependencies</li>
                <li>Creates a <Ic>/3d</Ic> gallery page with live previews of all 103 components</li>
                <li>Wires the route and styles into your app automatically</li>
                <li>Runs <Ic>npm install</Ic> to fetch the packages</li>
              </ul>
              <h3 className="mt-4 text-sm font-semibold text-slate-900">Component categories</h3>
              <div className="mt-2 rounded-xl border border-slate-200 text-sm">
                <table className="w-full text-left">
                  <thead className="bg-slate-50"><tr><th className="px-4 py-2 font-semibold text-slate-700">Category</th><th className="px-4 py-2 font-semibold text-slate-700">Count</th><th className="px-4 py-2 font-semibold text-slate-700">Examples</th></tr></thead>
                  <tbody className="divide-y divide-slate-100">
                    {[
                      ["Backgrounds", "25", "ConstellationField, WarpField, DotMatrix, CRT, LiquidForm"],
                      ["Buttons", "17", "ShaderButtons, CircleButtons, RectangleButtons, SkeuomorphicToggle"],
                      ["Effects", "16", "PortalField, LaserCollection, StructureFlow, TypographyVortex"],
                      ["CTAs", "9", "LumenCta, EditorialIntro, NewsletterFooter"],
                      ["Typography", "8", "TextAnimationCollection, 3D kinetic text effects"],
                      ["Scenes", "28", "BookshelfScene, TempleNight, GlobeCollection, Gallery"],
                    ].map(([cat, count, examples]) => (
                      <tr key={cat}><td className="px-4 py-1.5 font-medium text-slate-700">{cat}</td><td className="px-4 py-1.5 text-slate-500">{count}</td><td className="px-4 py-1.5 text-slate-500">{examples}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <h3 className="mt-4 text-sm font-semibold text-slate-900">Usage in your pages</h3>
              <CodeBlock title="Using a 3D background">{`import { ConstellationField } from "@designcodeio/threeui/components/ConstellationField";

function HeroSection() {
  return (
    <div className="relative h-screen">
      <div className="absolute inset-0">
        <ConstellationField />
      </div>
      <div className="relative z-10 flex items-center justify-center h-full">
        <h1 className="text-5xl font-bold text-white">Welcome</h1>
      </div>
    </div>
  );
}`}</CodeBlock>
              <InfoBox type="tip">The <Ic>/3d</Ic> gallery page uses IntersectionObserver to only mount components when visible on screen — keeping GPU usage minimal even with 103 components in the list.</InfoBox>
            </section>

            {/* ───── Database Designer ───── */}
            <section id="database-designer" className="mt-10 scroll-mt-14">
              <h2 className="text-2xl font-bold text-slate-900">Visual Database Designer</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                Every scaffolded project includes a <span className="font-semibold text-slate-700">Visual Database Designer</span> at <Ic>/dev/database</Ic> — a browser-based tool for designing your database schema visually without writing SQL by hand.
              </p>
              <h3 className="mt-4 text-sm font-semibold text-slate-900">Three tabs</h3>
              <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-200 p-4">
                  <h4 className="font-semibold text-slate-900">Add Table</h4>
                  <p className="mt-1.5 text-[13px] text-slate-500">Create tables visually. Set column names, types (VARCHAR, INT, TEXT, BOOLEAN, DATE, etc.), mark primary keys, nullable, unique, and default values.</p>
                </div>
                <div className="rounded-xl border border-slate-200 p-4">
                  <h4 className="font-semibold text-slate-900">SQL Editor</h4>
                  <p className="mt-1.5 text-[13px] text-slate-500">Paste <Ic>CREATE TABLE</Ic> SQL statements and tables are created automatically. Export your schema back to SQL for migrations.</p>
                </div>
                <div className="rounded-xl border border-slate-200 p-4">
                  <h4 className="font-semibold text-slate-900">ERD</h4>
                  <p className="mt-1.5 text-[13px] text-slate-500">Entity-relationship diagram with drag-and-drop tables, orthogonal relation lines, and a color-coded legend for relation types.</p>
                </div>
              </div>
              <h3 className="mt-4 text-sm font-semibold text-slate-900">Relation types</h3>
              <ul className="mt-1.5 ml-4 list-disc space-y-0.5 text-sm text-slate-500">
                <li><span className="font-semibold text-indigo-600">One-to-One</span> — e.g. User has one Profile</li>
                <li><span className="font-semibold text-sky-600">One-to-Many</span> — e.g. User has many Posts</li>
                <li><span className="font-semibold text-purple-600">Many-to-Many</span> — e.g. Posts have many Tags</li>
              </ul>
              <p className="mt-3 text-sm text-slate-500">
                Visit <Link to="/dev/database" className="font-semibold text-slate-700 underline hover:text-slate-900">/dev/database</Link> in your running app to start designing.
              </p>
            </section>

            {/* ───── Testing ───── */}
            <section id="testing" className="mt-10 scroll-mt-14">
              <h2 className="text-2xl font-bold text-slate-900">Testing</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                ForgeJS uses <span className="font-semibold text-slate-700">Vitest</span> for both unit and integration testing. Vitest is compatible with the Jest API but significantly faster thanks to Vite's native ESM support and smart file watching. The test runner is pre-configured — just write tests and run them.
              </p>
              <CodeBlock>{`npm test                # Run all tests once
npm run test:watch      # Watch mode — re-runs on file changes
npm run test:coverage   # Generate coverage report`}</CodeBlock>
              <h3 className="mt-4 text-sm font-semibold text-slate-900">Integration test example</h3>
              <p className="mt-1.5 text-sm text-slate-500">
                Integration tests use Fastify's <Ic>inject</Ic> method to send real HTTP requests without starting a server. This gives you full end-to-end testing of your routes, middleware, validation, and responses.
              </p>
              <CodeBlock title="tests/Feature/posts.test.ts">{`import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { buildApp } from "../../src/app";
import { FastifyInstance } from "fastify";

let app: FastifyInstance;

beforeAll(async () => {
  app = await buildApp();
});

afterAll(async () => {
  await app.close();
});

describe("POST /api/v1/posts", () => {
  it("creates a post with valid data", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/v1/posts",
      payload: { title: "Hello", content: "World" },
    });
    expect(res.statusCode).toBe(201);
    expect(res.json().data).toHaveProperty("title", "Hello");
  });

  it("rejects posts with missing title", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/v1/posts",
      payload: { content: "No title here" },
    });
    expect(res.statusCode).toBe(400);
  });
});`}</CodeBlock>
            </section>

            {/* ───── Production Audit ───── */}
            <section id="production-audit" className="mt-10 scroll-mt-14">
              <h2 className="text-2xl font-bold text-slate-900">Production Audit</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                Before deploying, run a full security and best-practice audit. The <Ic>forgejs audit</Ic> command scans your project for common vulnerabilities, misconfigurations, and missing best practices. It checks for exposed secrets in environment files, insecure dependencies, missing CORS configuration, unprotected routes, missing rate limiting, SQL injection risks, and more.
              </p>
              <CodeBlock>{`forgejs audit                # Full security & configuration audit
forgejs gh:protect           # Set up GitHub branch protection rules
forgejs gh:protect --dry-run # Preview the rules without applying them`}</CodeBlock>
              <p className="mt-3 text-sm text-slate-500">
                The <Ic>gh:protect</Ic> command configures branch protection on your GitHub repository — requiring pull request reviews, status checks passing before merge, enforcing signed commits, and preventing force pushes to your main branch. This ensures your deployment pipeline stays safe even as your team grows.
              </p>
            </section>

            {/* ───── Deployment ───── */}
            <section id="deployment" className="mt-10 scroll-mt-14">
              <h2 className="text-2xl font-bold text-slate-900">Deployment</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                ForgeJS projects are ready to deploy on any platform that runs Node.js or Docker. The scaffolded project includes a production Dockerfile, Docker Compose configuration for the database, and GitHub Actions CI/CD pipelines.
              </p>
              <h3 className="mt-4 text-sm font-semibold text-slate-900">Docker</h3>
              <p className="mt-1.5 text-sm text-slate-500">
                The included <Ic>Dockerfile</Ic> builds a minimal production image with multi-stage builds — the final image contains only compiled JavaScript and production dependencies.
              </p>
              <CodeBlock>{`docker build -t my-app .
docker compose up -d        # Starts the app + database`}</CodeBlock>
              <h3 className="mt-4 text-sm font-semibold text-slate-900">Manual build</h3>
              <p className="mt-1.5 text-sm text-slate-500">
                For platforms like Vercel, Railway, or a bare VPS, build each app separately:
              </p>
              <CodeBlock>{`cd apps/api && npm run build   # Compiles TypeScript to dist/
cd apps/web && npm run build   # Builds optimized React bundle`}</CodeBlock>
              <h3 className="mt-4 text-sm font-semibold text-slate-900">CI/CD pipelines</h3>
              <p className="mt-1.5 text-sm text-slate-500">
                The scaffolded project includes two GitHub Actions workflows:
              </p>
              <ul className="mt-1.5 ml-4 list-disc space-y-0.5 text-sm text-slate-500">
                <li><span className="font-semibold text-slate-700">ci.yml</span> — Runs tests, linting, and type checking on every push and pull request. Fails fast so broken code never reaches main.</li>
                <li><span className="font-semibold text-slate-700">codeql.yml</span> — Runs GitHub's CodeQL security analysis to catch vulnerabilities in your code automatically.</li>
              </ul>
              <h3 className="mt-4 text-sm font-semibold text-slate-900">Environment variables</h3>
              <p className="mt-1.5 text-sm text-slate-500">
                Set these in your hosting platform's environment configuration:
              </p>
              <CodeBlock title=".env.production">{`NODE_ENV=production
PORT=3000
DATABASE_URL=postgres://user:pass@db-host:5432/myapp
JWT_SECRET=your-long-random-secret-here
CORS_ORIGIN=https://yourdomain.com
REDIS_URL=redis://redis-host:6379`}</CodeBlock>
            </section>

            {/* ───── CLI Reference ───── */}
            <section id="cli-reference" className="mt-10 scroll-mt-14">
              <h2 className="text-2xl font-bold text-slate-900">CLI Reference</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-500">
                Every ForgeJS command is designed to save you time. Generators create files in the correct directory with the right boilerplate, database commands manage your schema, and operational commands handle security and deployment setup.
              </p>
              <h3 className="mt-4 text-sm font-semibold text-slate-900">Project</h3>
              <div className="mt-2 rounded-xl border border-slate-200 text-sm">
                <table className="w-full text-left">
                  <thead className="bg-slate-50"><tr><th className="px-4 py-2 font-semibold text-slate-700">Command</th><th className="px-4 py-2 font-semibold text-slate-700">Description</th></tr></thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr><td className="px-4 py-1.5 font-mono text-xs text-slate-700">forgejs new &lt;name&gt;</td><td className="px-4 py-1.5 text-slate-500">Create a new project with interactive setup</td></tr>
                    <tr><td className="px-4 py-1.5 font-mono text-xs text-slate-700">forgejs dev</td><td className="px-4 py-1.5 text-slate-500">Start API + web servers with hot reload</td></tr>
                    <tr><td className="px-4 py-1.5 font-mono text-xs text-slate-700">forgejs info</td><td className="px-4 py-1.5 text-slate-500">Display project config, DB, auth, and components</td></tr>
                  </tbody>
                </table>
              </div>
              <h3 className="mt-4 text-sm font-semibold text-slate-900">Code generators</h3>
              <div className="mt-2 rounded-xl border border-slate-200 text-sm">
                <table className="w-full text-left">
                  <thead className="bg-slate-50"><tr><th className="px-4 py-2 font-semibold text-slate-700">Command</th><th className="px-4 py-2 font-semibold text-slate-700">What it creates</th></tr></thead>
                  <tbody className="divide-y divide-slate-100">
                    {[
                      ["make:controller &lt;Name&gt;", "CRUD controller with index/show/store/update/destroy"],
                      ["make:model &lt;Name&gt;", "Model class + migration file"],
                      ["make:middleware &lt;Name&gt;", "Fastify preHandler middleware function"],
                      ["make:service &lt;Name&gt;", "Business logic service class"],
                      ["make:action &lt;Name&gt;", "Single-purpose action with execute()"],
                      ["make:dto &lt;Name&gt;", "Data transfer object for type-safe payloads"],
                      ["make:enum &lt;Name&gt;", "TypeScript enum for status/type constants"],
                      ["make:event &lt;Name&gt;", "Domain event definition with typed payload"],
                      ["make:listener &lt;Name&gt;", "Event listener with handle() method"],
                      ["make:job &lt;Name&gt;", "Background job for BullMQ queue"],
                      ["make:observer &lt;Name&gt;", "Model observer (created/updated/deleted hooks)"],
                      ["make:policy &lt;Name&gt;", "Authorization policy with can* methods"],
                      ["make:repository &lt;Name&gt;", "Data access layer for complex queries"],
                      ["make:resource &lt;Name&gt;", "Response transformer (shape API output)"],
                      ["make:rule &lt;Name&gt;", "Custom validation rule"],
                      ["make:notification &lt;Name&gt;", "Notification class (email/SMS/push)"],
                      ["make:interface &lt;Name&gt;", "TypeScript interface definition"],
                      ["make:request &lt;Name&gt;", "Form request with validation schema"],
                    ].map(([cmd, desc]) => (
                      <tr key={cmd}><td className="px-4 py-1.5 font-mono text-xs text-slate-700">forgejs {cmd}</td><td className="px-4 py-1.5 text-slate-500">{desc}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <h3 className="mt-4 text-sm font-semibold text-slate-900">Database &amp; auth</h3>
              <div className="mt-2 rounded-xl border border-slate-200 text-sm">
                <table className="w-full text-left">
                  <thead className="bg-slate-50"><tr><th className="px-4 py-2 font-semibold text-slate-700">Command</th><th className="px-4 py-2 font-semibold text-slate-700">Description</th></tr></thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr><td className="px-4 py-1.5 font-mono text-xs text-slate-700">forgejs db:migrate</td><td className="px-4 py-1.5 text-slate-500">Run all pending database migrations</td></tr>
                    <tr><td className="px-4 py-1.5 font-mono text-xs text-slate-700">forgejs db:migrate --rollback</td><td className="px-4 py-1.5 text-slate-500">Undo the last batch of migrations</td></tr>
                    <tr><td className="px-4 py-1.5 font-mono text-xs text-slate-700">forgejs db:migrate --fresh</td><td className="px-4 py-1.5 text-slate-500">Drop all tables and re-run migrations</td></tr>
                    <tr><td className="px-4 py-1.5 font-mono text-xs text-slate-700">forgejs db:seed</td><td className="px-4 py-1.5 text-slate-500">Seed the database with test data</td></tr>
                    <tr><td className="px-4 py-1.5 font-mono text-xs text-slate-700">forgejs auth:add</td><td className="px-4 py-1.5 text-slate-500">Add JWT or session auth (model, controllers, middleware, pages)</td></tr>
                  </tbody>
                </table>
              </div>
              <h3 className="mt-4 text-sm font-semibold text-slate-900">UI components &amp; operations</h3>
              <div className="mt-2 rounded-xl border border-slate-200 text-sm">
                <table className="w-full text-left">
                  <thead className="bg-slate-50"><tr><th className="px-4 py-2 font-semibold text-slate-700">Command</th><th className="px-4 py-2 font-semibold text-slate-700">Description</th></tr></thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr><td className="px-4 py-1.5 font-mono text-xs text-slate-700">forgejs ui:add &lt;names...&gt;</td><td className="px-4 py-1.5 text-slate-500">Install one or more UI components into your project</td></tr>
                    <tr><td className="px-4 py-1.5 font-mono text-xs text-slate-700">forgejs ui:remove &lt;names...&gt;</td><td className="px-4 py-1.5 text-slate-500">Remove installed UI components</td></tr>
                    <tr><td className="px-4 py-1.5 font-mono text-xs text-slate-700">forgejs ui:list</td><td className="px-4 py-1.5 text-slate-500">List all 116 available components with descriptions</td></tr>
                    <tr><td className="px-4 py-1.5 font-mono text-xs text-slate-700">forgejs ui:3d</td><td className="px-4 py-1.5 text-slate-500">Install 103 ThreeUI 3D components + /3d gallery page</td></tr>
                    <tr><td className="px-4 py-1.5 font-mono text-xs text-slate-700">forgejs ui:mui</td><td className="px-4 py-1.5 text-slate-500">Add Material UI support (ThemeProvider + CssBaseline)</td></tr>
                    <tr><td className="px-4 py-1.5 font-mono text-xs text-slate-700">forgejs audit</td><td className="px-4 py-1.5 text-slate-500">Run security and best-practice audit</td></tr>
                    <tr><td className="px-4 py-1.5 font-mono text-xs text-slate-700">forgejs gh:protect</td><td className="px-4 py-1.5 text-slate-500">Configure GitHub branch protection rules</td></tr>
                  </tbody>
                </table>
              </div>
            </section>

            {/* footer */}
            <footer className="mt-10 border-t border-slate-200 pt-5 pb-6">
              <p className="text-center text-xs text-slate-400">
                ForgeJS — Fastify API + React/Tailwind, scaffolded in seconds.<br />
                Built by Sahan Chamod.
              </p>
            </footer>

          </main>
        </div>
      </div>
    </>
  );
}
