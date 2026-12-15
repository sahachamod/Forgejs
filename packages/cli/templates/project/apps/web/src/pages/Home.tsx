import { useEffect, useState } from "react";

const LINKS = [
  {
    title: "Documentation",
    description: "The ForgeJS README - commands, components, and how everything is wired.",
    href: "https://github.com/sahachamod/Forgejs#readme",
  },
  {
    title: "API docs",
    description: "Auto-generated OpenAPI docs for every route, served at /docs in development.",
    href: "/docs",
  },
  {
    title: "UI components",
    description: "Run `forgejs ui:list` to browse 43 prebuilt, mobile-responsive Tailwind components.",
    href: "https://github.com/sahachamod/Forgejs#-the-43-components",
  },
  {
    title: "GitHub",
    description: "Source, issues, and the full command reference.",
    href: "https://github.com/sahachamod/Forgejs",
  },
];

export default function Home() {
  const [status, setStatus] = useState<string>("checking...");

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((data) => setStatus(data.status ?? "unknown"))
      .catch(() => setStatus("unreachable"));
  }, []);

  const healthy = status === "ok";

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto flex max-w-4xl flex-col items-center px-6 py-20 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-xl font-bold text-white">
          {"__APP_NAME__".charAt(0).toUpperCase()}
        </div>

        <h1 className="mt-6 text-3xl font-bold tracking-tight text-slate-900">__APP_NAME__</h1>
        <p className="mt-2 text-slate-500">
          Built with <span className="font-semibold text-slate-700">ForgeJS</span>
        </p>

        <span
          className={`mt-6 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
            healthy ? "border-green-200 bg-green-50 text-green-700" : "border-slate-200 bg-slate-50 text-slate-500"
          }`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${healthy ? "bg-green-500" : "bg-slate-400"}`} />
          API health: {status}
        </span>

        <div className="mt-14 grid w-full grid-cols-1 gap-4 text-left sm:grid-cols-2">
          {LINKS.map((link) => (
            <a
              key={link.title}
              href={link.href}
              target={link.href.startsWith("http") ? "_blank" : undefined}
              rel={link.href.startsWith("http") ? "noreferrer" : undefined}
              className="rounded-xl border border-slate-200 p-5 transition-colors hover:border-slate-300 hover:bg-slate-50"
            >
              <h2 className="font-semibold text-slate-900">{link.title}</h2>
              <p className="mt-1 text-sm text-slate-500">{link.description}</p>
            </a>
          ))}
        </div>

        <p className="mt-16 text-xs text-slate-400">ForgeJS - Fastify API + React/Tailwind, scaffolded in seconds.</p>
      </div>
    </div>
  );
}
