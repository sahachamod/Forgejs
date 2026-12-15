import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { COMPONENTS_MANIFEST } from "@/lib/components-manifest";

// Only tells us which files exist, never imports their code here - the gallery
// itself must stay safe to render even for components this project hasn't installed.
const installedModules = import.meta.glob("../components/ui/*.tsx");
const installedFiles = new Set(
  Object.keys(installedModules).map((p) => p.split("/").pop()!.replace(/\.tsx$/i, "").toLowerCase())
);

function isInstalled(file: string) {
  return installedFiles.has(file.replace(/\.tsx$/i, "").toLowerCase());
}

export default function Components() {
  const [category, setCategory] = useState<string>("all");
  const categories = useMemo(
    () => ["all", ...Array.from(new Set(COMPONENTS_MANIFEST.map((c) => c.category))).sort()],
    []
  );
  const visible = category === "all" ? COMPONENTS_MANIFEST : COMPONENTS_MANIFEST.filter((c) => c.category === category);
  const installedCount = COMPONENTS_MANIFEST.filter((c) => isInstalled(c.file)).length;

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-5xl px-6 py-16">
        <Link to="/" className="text-sm font-medium text-slate-500 hover:text-slate-900">
          &larr; Back home
        </Link>

        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900">UI components</h1>
        <p className="mt-2 text-slate-500">
          {COMPONENTS_MANIFEST.length} prebuilt Tailwind components · {installedCount} installed in this project.
          Run <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm">forgejs ui:add &lt;name&gt;</code> to pull
          in any of the rest.
        </p>

        <div className="mt-8 flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-full border px-3 py-1 text-sm font-medium transition-colors ${
                category === c
                  ? "border-slate-900 bg-slate-900 text-white"
                  : "border-slate-200 text-slate-600 hover:border-slate-300"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((c) => {
            const installed = isInstalled(c.file);
            return (
              <Link
                key={c.key}
                to={`/components/${c.key}`}
                className="rounded-xl border border-slate-200 p-5 text-left transition-colors hover:border-slate-300 hover:bg-slate-50"
              >
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold text-slate-900">{c.title}</h2>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      installed ? "bg-green-50 text-green-700" : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {installed ? "installed" : "available"}
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-500">{c.description}</p>
                <p className="mt-3 text-xs uppercase tracking-wide text-slate-400">{c.category}</p>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
