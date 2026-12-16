import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { COMPONENTS_MANIFEST } from "@/lib/components-manifest";
import { ComponentPreview } from "./component-previews";

const installedModules = import.meta.glob("../components/ui/*.tsx");
const installedFiles = new Set(
  Object.keys(installedModules).map((p) => p.split("/").pop()!.replace(/\.tsx$/i, "").toLowerCase())
);

function isInstalled(file: string) {
  return installedFiles.has(file.replace(/\.tsx$/i, "").toLowerCase());
}

const CATEGORY_ICONS: Record<string, string> = {
  layout: "⬜",
  forms: "📝",
  surfaces: "🗂️",
  feedback: "💬",
  "data-display": "📊",
  utility: "🔧",
  charts: "📈",
};

export default function Components() {
  const [category, setCategory] = useState<string>("all");
  const [search, setSearch] = useState("");

  const categories = useMemo(
    () => ["all", ...Array.from(new Set(COMPONENTS_MANIFEST.map((c) => c.category))).sort()],
    []
  );

  const visible = useMemo(() => {
    let items = category === "all" ? COMPONENTS_MANIFEST : COMPONENTS_MANIFEST.filter((c) => c.category === category);
    if (search.trim()) {
      const q = search.toLowerCase();
      items = items.filter(
        (c) => c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q) || c.key.includes(q)
      );
    }
    return items;
  }, [category, search]);

  const installedCount = COMPONENTS_MANIFEST.filter((c) => isInstalled(c.file)).length;

  const grouped = useMemo(() => {
    const map = new Map<string, typeof visible>();
    for (const c of visible) {
      if (!map.has(c.category)) map.set(c.category, []);
      map.get(c.category)!.push(c);
    }
    return map;
  }, [visible]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <div className="mx-auto max-w-7xl px-6 py-16">
        <Link to="/" className="text-sm font-medium text-slate-500 hover:text-slate-900">
          &larr; Back home
        </Link>

        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">UI Component Gallery</h1>
            <p className="mt-2 text-slate-500">
              <span className="font-semibold text-slate-700">{COMPONENTS_MANIFEST.length}</span> prebuilt Tailwind
              components &middot;{" "}
              <span className="font-semibold text-green-600">{installedCount}</span> installed.
              Run{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-sm font-medium text-slate-800">
                forgejs ui:add &lt;name&gt;
              </code>{" "}
              to pull in any component.
            </p>
          </div>

          {/* search */}
          <div className="relative w-full sm:w-72">
            <svg
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <circle cx="11" cy="11" r="8" />
              <path d="M21 21l-4.3-4.3" />
            </svg>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search components…"
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none transition-shadow placeholder:text-slate-400 focus:border-slate-300 focus:ring-2 focus:ring-slate-100"
            />
          </div>
        </div>

        {/* category filters */}
        <div className="mt-6 flex flex-wrap gap-2">
          {categories.map((c) => {
            const count = c === "all" ? COMPONENTS_MANIFEST.length : COMPONENTS_MANIFEST.filter((x) => x.category === c).length;
            return (
              <button
                key={c}
                onClick={() => setCategory(c)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-all ${
                  category === c
                    ? "border-slate-900 bg-slate-900 text-white shadow-sm"
                    : "border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-white"
                }`}
              >
                {c !== "all" && <span className="text-xs">{CATEGORY_ICONS[c] ?? "•"}</span>}
                <span className="capitalize">{c}</span>
                <span
                  className={`ml-0.5 rounded-full px-1.5 py-0.5 text-xs ${
                    category === c ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* component grid, grouped by category */}
        {visible.length === 0 ? (
          <div className="mt-16 text-center">
            <p className="text-lg font-medium text-slate-400">No components match your search.</p>
            <button onClick={() => { setSearch(""); setCategory("all"); }} className="mt-2 text-sm text-slate-500 underline hover:text-slate-700">
              Clear filters
            </button>
          </div>
        ) : (
          Array.from(grouped.entries()).map(([cat, items]) => (
            <div key={cat} className="mt-10">
              <div className="mb-4 flex items-center gap-2">
                <span className="text-lg">{CATEGORY_ICONS[cat] ?? "•"}</span>
                <h2 className="text-lg font-bold capitalize text-slate-900">{cat}</h2>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">
                  {items.length}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {items.map((c) => {
                  const installed = isInstalled(c.file);
                  return (
                    <Link
                      key={c.key}
                      to={`/components/${c.key}`}
                      className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-all hover:border-slate-300 hover:shadow-md"
                    >
                      {/* visual preview area */}
                      <div className="relative flex min-h-[120px] items-center justify-center border-b border-slate-100 bg-[radial-gradient(circle,_#f8fafc_1px,_transparent_1px)] bg-[length:12px_12px] p-4">
                        <div className="w-full max-w-[200px]">
                          <ComponentPreview componentKey={c.key} />
                        </div>
                        {/* installed badge */}
                        <span
                          className={`absolute right-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            installed
                              ? "bg-green-50 text-green-700 ring-1 ring-green-200"
                              : "bg-slate-50 text-slate-400 ring-1 ring-slate-200"
                          }`}
                        >
                          {installed ? "✓ Installed" : "Available"}
                        </span>
                      </div>

                      {/* info */}
                      <div className="flex flex-1 flex-col p-4">
                        <h3 className="font-semibold text-slate-900 group-hover:text-slate-700">
                          {c.title}
                        </h3>
                        <p className="mt-1 flex-1 text-sm leading-relaxed text-slate-500">
                          {c.description}
                        </p>
                        <div className="mt-3 flex items-center justify-between">
                          <code className="rounded bg-slate-50 px-1.5 py-0.5 text-xs text-slate-500">
                            {c.key}
                          </code>
                          <span className="text-xs text-slate-400 transition-colors group-hover:text-slate-600">
                            View →
                          </span>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))
        )}

        {/* footer help */}
        <div className="mt-16 rounded-xl border border-slate-200 bg-slate-50 p-6 text-center">
          <h3 className="font-semibold text-slate-900">Install any component in one command</h3>
          <div className="mx-auto mt-3 inline-block rounded-lg bg-slate-900 px-5 py-2.5 font-mono text-sm text-white">
            forgejs ui:add button card modal table
          </div>
          <p className="mt-3 text-sm text-slate-500">
            Components are copied into{" "}
            <code className="text-slate-700">apps/web/src/components/ui/</code> — fully yours to
            customize.
          </p>
        </div>
      </div>
    </div>
  );
}
