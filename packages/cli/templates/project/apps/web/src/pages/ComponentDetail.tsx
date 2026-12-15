import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { COMPONENTS_MANIFEST } from "@/lib/components-manifest";

// Eager + raw: this page only ever needs source text, never the component's own
// module (rendering an arbitrary component with no real props is how demo pages
// end up crashing on required props). Reading the code is always safe.
const sourceFiles = import.meta.glob("../components/ui/*.tsx", { query: "?raw", import: "default", eager: true }) as Record<
  string,
  string
>;

function findSource(file: string): string | null {
  const target = file.replace(/\.tsx$/i, "").toLowerCase();
  for (const [p, content] of Object.entries(sourceFiles)) {
    const name = p.split("/").pop()!.replace(/\.tsx$/i, "").toLowerCase();
    if (name === target) return content;
  }
  return null;
}

export default function ComponentDetail() {
  const { key } = useParams<{ key: string }>();
  const [copied, setCopied] = useState(false);
  const entry = COMPONENTS_MANIFEST.find((c) => c.key === key);

  if (!entry) {
    return (
      <div className="min-h-screen bg-white">
        <div className="mx-auto max-w-3xl px-6 py-16">
          <Link to="/components" className="text-sm font-medium text-slate-500 hover:text-slate-900">
            &larr; Back to components
          </Link>
          <p className="mt-6 text-slate-500">No component named "{key}" in the catalog.</p>
        </div>
      </div>
    );
  }

  const source = findSource(entry.file);
  const addCommand = `forgejs ui:add ${entry.key}`;

  return (
    <div className="min-h-screen bg-white">
      <div className="mx-auto max-w-3xl px-6 py-16">
        <Link to="/components" className="text-sm font-medium text-slate-500 hover:text-slate-900">
          &larr; Back to components
        </Link>

        <div className="mt-4 flex items-center gap-3">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">{entry.title}</h1>
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-medium ${
              source ? "bg-green-50 text-green-700" : "bg-slate-100 text-slate-500"
            }`}
          >
            {source ? "installed" : "available"}
          </span>
        </div>
        <p className="mt-2 text-slate-500">{entry.description}</p>
        <p className="mt-1 text-xs uppercase tracking-wide text-slate-400">{entry.category}</p>

        {source ? (
          <>
            <p className="mt-10 text-sm font-medium text-slate-700">
              Source - apps/web/src/components/ui/{entry.file}
            </p>
            <pre className="mt-2 max-h-[32rem] overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-800">
              <code>{source}</code>
            </pre>
          </>
        ) : (
          <div className="mt-10 rounded-xl border border-slate-200 p-5">
            <p className="text-sm text-slate-600">
              Not installed in this project yet. Pull it in with:
            </p>
            <div className="mt-3 flex items-center gap-2">
              <code className="flex-1 rounded-lg bg-slate-900 px-3 py-2 text-sm text-white">{addCommand}</code>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(addCommand);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
                className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:border-slate-300"
              >
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
