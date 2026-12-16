import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { COMPONENTS_MANIFEST } from "@/lib/components-manifest";

const CATEGORIES: Record<string, string> = {
  layout: "Layout",
  forms: "Forms",
  surfaces: "Surfaces",
  feedback: "Feedback",
  "data-display": "Data Display",
  utility: "Utility",
  charts: "Charts",
};

const NAV = [
  { id: "getting-started", label: "Getting Started" },
  { id: "cli-commands", label: "CLI Commands" },
  { id: "ui-components", label: "UI Components" },
  { id: "project-structure", label: "Project Structure" },
  { id: "configuration", label: "Configuration" },
];

function ScrollToHash() {
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.querySelector(hash);
      if (el) el.scrollIntoView({ behavior: "smooth" });
    }
  }, [hash]);
  return null;
}

function grouped() {
  const map: Record<string, typeof COMPONENTS_MANIFEST> = {};
  for (const c of COMPONENTS_MANIFEST) {
    (map[c.category] ??= []).push(c);
  }
  return map;
}

export default function Docs() {
  const groups = grouped();

  return (
    <div className="min-h-screen bg-white">
      <ScrollToHash />

      {/* top bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
          <Link to="/" className="text-sm font-semibold text-slate-900 hover:text-slate-700">
            &larr; __APP_NAME__
          </Link>
          <nav className="hidden gap-6 md:flex">
            {NAV.map((n) => (
              <a key={n.id} href={`#${n.id}`} className="text-sm text-slate-500 hover:text-slate-900">
                {n.label}
              </a>
            ))}
          </nav>
          <a
            href="https://github.com/sahachamod/Forgejs"
            target="_blank"
            rel="noreferrer"
            className="text-sm text-slate-500 hover:text-slate-900"
          >
            GitHub &#8599;
          </a>
        </div>
      </header>

      <div className="mx-auto flex max-w-6xl gap-10 px-6 py-10">
        {/* sidebar nav */}
        <aside className="hidden w-48 shrink-0 md:block">
          <nav className="sticky top-20 space-y-1">
            {NAV.map((n) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                className="block rounded-md px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              >
                {n.label}
              </a>
            ))}
          </nav>
        </aside>

        {/* content */}
        <main className="min-w-0 flex-1">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Documentation</h1>
          <p className="mt-2 text-slate-500">
            Everything you need to know about your ForgeJS project.
          </p>

          {/* Getting Started */}
          <section id="getting-started" className="mt-12 scroll-mt-20">
            <h2 className="text-2xl font-bold text-slate-900">Getting Started</h2>
            <div className="mt-4 space-y-4 text-sm leading-relaxed text-slate-600">
              <p>Your project was scaffolded with <strong className="text-slate-800">ForgeJS</strong> &mdash; a CLI that generates a production-ready Fastify API + React/Tailwind frontend with batteries included.</p>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <p className="font-mono text-xs text-slate-500">Start the dev server</p>
                <pre className="mt-2 font-mono text-sm text-slate-800">npm run dev</pre>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <p className="font-mono text-xs text-slate-500">Run tests</p>
                <pre className="mt-2 font-mono text-sm text-slate-800">npm test</pre>
              </div>

              <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
                <p className="font-mono text-xs text-slate-500">Build for production</p>
                <pre className="mt-2 font-mono text-sm text-slate-800">npm run build</pre>
              </div>
            </div>
          </section>

          {/* CLI Commands */}
          <section id="cli-commands" className="mt-16 scroll-mt-20">
            <h2 className="text-2xl font-bold text-slate-900">CLI Commands</h2>
            <div className="mt-4 overflow-hidden rounded-lg border border-slate-200">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-medium">Command</th>
                    <th className="px-4 py-3 font-medium">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {[
                    ["forgejs new <name>", "Scaffold a new project"],
                    ["forgejs dev", "Start API + web in parallel"],
                    ["forgejs make:controller <Name>", "Generate a controller"],
                    ["forgejs make:model <Name>", "Generate a model"],
                    ["forgejs make:middleware <Name>", "Generate middleware"],
                    ["forgejs make:service <Name>", "Generate a service"],
                    ["forgejs make:action <Name>", "Generate an action"],
                    ["forgejs make:dto <Name>", "Generate a DTO"],
                    ["forgejs make:enum <Name>", "Generate an enum"],
                    ["forgejs make:event <Name>", "Generate an event"],
                    ["forgejs make:listener <Name>", "Generate a listener"],
                    ["forgejs make:job <Name>", "Generate a job"],
                    ["forgejs make:observer <Name>", "Generate an observer"],
                    ["forgejs make:policy <Name>", "Generate a policy"],
                    ["forgejs make:repository <Name>", "Generate a repository"],
                    ["forgejs make:resource <Name>", "Generate a resource"],
                    ["forgejs make:rule <Name>", "Generate a validation rule"],
                    ["forgejs make:notification <Name>", "Generate a notification"],
                    ["forgejs make:interface <Name>", "Generate an interface"],
                    ["forgejs make:request <Name>", "Generate a form request"],
                    ["forgejs ui:add <names...>", "Install UI components"],
                    ["forgejs ui:remove <names...>", "Remove UI components"],
                    ["forgejs ui:list", "Browse all 106 components"],
                    ["forgejs auth:add", "Add authentication (JWT or session)"],
                    ["forgejs db:seed", "Run database seeders"],
                    ["forgejs db:migrate", "Run database migrations"],
                    ["forgejs audit", "Security and best-practice audit"],
                    ["forgejs gh:protect", "Set up GitHub branch protection"],
                    ["forgejs info", "Show project info"],
                  ].map(([cmd, desc]) => (
                    <tr key={cmd}>
                      <td className="whitespace-nowrap px-4 py-2.5 font-mono text-xs text-slate-800">{cmd}</td>
                      <td className="px-4 py-2.5 text-slate-500">{desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* UI Components */}
          <section id="ui-components" className="mt-16 scroll-mt-20">
            <h2 className="text-2xl font-bold text-slate-900">UI Components</h2>
            <p className="mt-2 text-sm text-slate-500">
              {COMPONENTS_MANIFEST.length} prebuilt, mobile-responsive Tailwind components across {Object.keys(CATEGORIES).length} categories. Install any with <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-700">forgejs ui:add &lt;name&gt;</code>
            </p>

            <div className="mt-6 space-y-8">
              {Object.entries(CATEGORIES).map(([cat, label]) => {
                const items = groups[cat];
                if (!items?.length) return null;
                return (
                  <div key={cat}>
                    <h3 className="text-lg font-semibold text-slate-800">
                      {label} <span className="text-sm font-normal text-slate-400">({items.length})</span>
                    </h3>
                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {items.map((c) => (
                        <div
                          key={c.key}
                          className="rounded-lg border border-slate-200 px-4 py-3 transition-colors hover:border-slate-300 hover:bg-slate-50"
                        >
                          <p className="font-medium text-slate-800">{c.title}</p>
                          <p className="mt-0.5 text-xs text-slate-500">{c.description}</p>
                          <p className="mt-1.5 font-mono text-[11px] text-slate-400">forgejs ui:add {c.key}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Project Structure */}
          <section id="project-structure" className="mt-16 scroll-mt-20">
            <h2 className="text-2xl font-bold text-slate-900">Project Structure</h2>
            <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
              <pre className="text-xs leading-relaxed text-slate-700">{`your-app/
├── apps/
│   ├── api/                    # Fastify backend
│   │   ├── src/
│   │   │   ├── app/
│   │   │   │   ├── Http/
│   │   │   │   │   ├── Controllers/
│   │   │   │   │   ├── Middleware/
│   │   │   │   │   └── Requests/
│   │   │   │   ├── Models/
│   │   │   │   ├── Services/
│   │   │   │   ├── Actions/
│   │   │   │   ├── DTOs/
│   │   │   │   ├── Events/
│   │   │   │   ├── Listeners/
│   │   │   │   ├── Jobs/
│   │   │   │   └── Policies/
│   │   │   ├── config/
│   │   │   ├── database/
│   │   │   ├── plugins/
│   │   │   └── routes/
│   │   └── tests/
│   └── web/                    # React frontend
│       └── src/
│           ├── components/ui/  # Installed UI components
│           ├── pages/
│           ├── hooks/
│           ├── layouts/
│           ├── services/
│           └── stores/
├── docker/
├── docs/
├── scripts/
├── compose.yaml
├── Dockerfile
└── forgejs.config.json`}</pre>
            </div>
          </section>

          {/* Configuration */}
          <section id="configuration" className="mt-16 scroll-mt-20">
            <h2 className="text-2xl font-bold text-slate-900">Configuration</h2>
            <div className="mt-4 space-y-4 text-sm leading-relaxed text-slate-600">
              <p>Your project is configured via environment variables and <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-700">forgejs.config.json</code>.</p>

              <div className="overflow-hidden rounded-lg border border-slate-200">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-4 py-3 font-medium">Variable</th>
                      <th className="px-4 py-3 font-medium">Description</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {[
                      ["PORT", "API server port (default: 3000)"],
                      ["HOST", "API server host (default: 0.0.0.0)"],
                      ["NODE_ENV", "Environment (development / production)"],
                      ["DATABASE_URL", "Database connection string"],
                      ["DB_HOST / DB_PORT", "Database host and port"],
                      ["DB_USER / DB_PASSWORD", "Database credentials"],
                      ["DB_NAME", "Database name"],
                      ["REDIS_URL", "Redis connection (for sessions/cache)"],
                      ["JWT_SECRET", "JWT signing secret"],
                      ["SESSION_SECRET", "Session cookie secret"],
                      ["CORS_ORIGIN", "Allowed CORS origins"],
                      ["API_DOCS_ENABLED", "Enable Swagger UI in production"],
                    ].map(([v, d]) => (
                      <tr key={v}>
                        <td className="whitespace-nowrap px-4 py-2.5 font-mono text-xs text-slate-800">{v}</td>
                        <td className="px-4 py-2.5 text-slate-500">{d}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <div className="mt-20 border-t border-slate-200 pt-8 text-center text-xs text-slate-400">
            ForgeJS v0.12.0 &mdash; Fastify + React + Tailwind, scaffolded in seconds.
          </div>
        </main>
      </div>
    </div>
  );
}
