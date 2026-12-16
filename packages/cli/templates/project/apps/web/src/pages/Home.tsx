import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Logo } from "../components/Logo";

type CardLink = {
  title: string;
  description: string;
  icon: ReactNode;
} & ({ to: string; href?: never } | { href: string; to?: never });

const LINKS: CardLink[] = [
  {
    title: "Documentation",
    description: "Framework concepts, project structure, and a full guide on how to use ForgeJS.",
    to: "/guide",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-6 w-6">
        <path d="M12 6.5c-1.5-1-4-1.5-6-1.5v13c2 0 4.5.5 6 1.5m0-13c1.5-1 4-1.5 6-1.5v13c-2 0-4.5.5-6 1.5m0-13v13" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "API Docs",
    description: "Live, auto-generated OpenAPI docs for every route your controllers define.",
    to: "/reference",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-6 w-6">
        <path d="M8.5 7 4 12l4.5 5M15.5 7 20 12l-4.5 5M13.5 4.5l-3 15" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    title: "UI Components",
    description: "Browse all 116 prebuilt Tailwind components with live visual previews and install commands.",
    to: "/components",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-6 w-6">
        <rect x="4" y="4" width="7" height="7" rx="1.5" />
        <rect x="13" y="4" width="7" height="7" rx="1.5" />
        <rect x="4" y="13" width="7" height="7" rx="1.5" />
        <rect x="13" y="13" width="7" height="7" rx="1.5" />
      </svg>
    ),
  },
  {
    title: "GitHub",
    description: "Source, issues, and the full command reference.",
    href: "https://github.com/sahachamod/Forgejs",
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6">
        <path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.56-1.11-4.56-4.95 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.85-2.34 4.7-4.57 4.95.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z" />
      </svg>
    ),
  },
];

function CardBody({ link }: { link: CardLink }) {
  return (
    <>
      <div className="text-slate-400 transition-colors group-hover:text-slate-700">{link.icon}</div>
      <h2 className="mt-3 font-semibold text-slate-900">{link.title}</h2>
      <p className="mt-1 text-sm text-slate-500">{link.description}</p>
    </>
  );
}

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <header className="mx-auto flex max-w-4xl items-center justify-end px-6 pt-8">
        <a
          href="https://github.com/sahachamod/Forgejs"
          target="_blank"
          rel="noreferrer"
          className="text-sm font-medium text-slate-500 hover:text-slate-900"
        >
          GitHub &#8599;
        </a>
      </header>

      <div className="mx-auto flex max-w-4xl flex-col items-center px-6 pb-20 pt-10 text-center">
        <Logo />

        <h1 className="mt-6 text-3xl font-bold tracking-tight text-slate-900">__APP_NAME__</h1>
        <p className="mt-2 text-slate-500">
          Built with <span className="font-semibold text-slate-700">ForgeJS</span>
        </p>

        <div className="mt-14 grid w-full grid-cols-1 gap-4 text-left sm:grid-cols-2">
          {LINKS.map((link) =>
            link.to ? (
              <Link key={link.title} to={link.to} className="group rounded-xl border border-slate-200 p-5 transition-colors hover:border-slate-300 hover:bg-slate-50">
                <CardBody link={link} />
              </Link>
            ) : (
              <a
                key={link.title}
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="group rounded-xl border border-slate-200 p-5 transition-colors hover:border-slate-300 hover:bg-slate-50"
              >
                <CardBody link={link} />
              </a>
            )
          )}
        </div>

        {/* Dev Tools */}
        <div className="mt-10 w-full">
          <h3 className="mb-3 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">Dev Tools</h3>
          <div className="grid w-full grid-cols-1 gap-3 text-left">
            <Link to="/dev/database" className="group flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 transition-colors hover:border-slate-300 hover:bg-slate-50">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-5 w-5 text-slate-400 group-hover:text-slate-700">
                <ellipse cx="12" cy="6" rx="8" ry="3" /><path d="M4 6v6c0 1.66 3.58 3 8 3s8-1.34 8-3V6" /><path d="M4 12v6c0 1.66 3.58 3 8 3s8-1.34 8-3v-6" />
              </svg>
              <div>
                <p className="text-sm font-semibold text-slate-900">DB Designer</p>
                <p className="text-xs text-slate-500">Visual ERD, generate migrations & models</p>
              </div>
            </Link>
            <Link to="/3d" className="group flex items-center gap-3 rounded-xl border border-slate-200 px-4 py-3 transition-colors hover:border-slate-300 hover:bg-slate-50">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-5 w-5 text-slate-400 group-hover:text-slate-700">
                <path d="M12 2L2 7l10 5 10-5-10-5Z" /><path d="M2 17l10 5 10-5" /><path d="M2 12l10 5 10-5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div>
                <p className="text-sm font-semibold text-slate-900">3D Components</p>
                <p className="text-xs text-slate-500">103 interactive Three.js components by ThreeUI</p>
              </div>
            </Link>
          </div>
        </div>

        <p className="mt-10 text-xs text-slate-400">ForgeJS - Fastify API + React/Tailwind, scaffolded in seconds.</p>
      </div>
    </div>
  );
}
