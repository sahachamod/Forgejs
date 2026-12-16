import { Link } from "react-router-dom";
import { Logo } from "../components/Logo";

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <header className="mx-auto flex max-w-4xl items-center justify-between px-6 pt-8">
        <Link to="/docs" className="text-sm font-medium text-slate-500 hover:text-slate-900">
          Docs
        </Link>
        <a
          href="https://github.com/sahachamod/Forgejs"
          target="_blank"
          rel="noreferrer"
          className="text-sm font-medium text-slate-500 hover:text-slate-900"
        >
          GitHub &#8599;
        </a>
      </header>

      <div className="mx-auto flex max-w-4xl flex-col items-center px-6 pb-20 pt-24 text-center">
        <Logo />

        <h1 className="mt-6 text-4xl font-bold tracking-tight text-slate-900">__APP_NAME__</h1>
        <p className="mt-3 text-lg text-slate-500">
          Built with <span className="font-semibold text-slate-700">ForgeJS</span> &mdash; Fastify + React + Tailwind, scaffolded in seconds.
        </p>

        <div className="mt-10 flex gap-4">
          <Link
            to="/docs"
            className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-slate-800"
          >
            Read the docs
          </Link>
          <a
            href="https://github.com/sahachamod/Forgejs"
            target="_blank"
            rel="noreferrer"
            className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            View on GitHub
          </a>
        </div>

        <p className="mt-20 text-xs text-slate-400">ForgeJS v0.12.0</p>
      </div>
    </div>
  );
}
