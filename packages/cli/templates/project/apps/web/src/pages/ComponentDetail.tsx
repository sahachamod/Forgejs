import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { COMPONENTS_MANIFEST } from "@/lib/components-manifest";
import { ComponentPreview, PREVIEWS } from "./component-previews";

const sourceFiles = import.meta.glob("../components/ui/*.tsx", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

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
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const entry = COMPONENTS_MANIFEST.find((c) => c.key === key);

  if (!entry) {
    return (
      <div className="min-h-screen bg-white">
        <div className="mx-auto max-w-4xl px-6 py-16">
          <Link to="/components" className="text-sm font-medium text-slate-500 hover:text-slate-900">
            &larr; Back to components
          </Link>
          <p className="mt-6 text-slate-500">No component named &ldquo;{key}&rdquo; in the catalog.</p>
        </div>
      </div>
    );
  }

  const source = findSource(entry.file);
  const hasPreview = !!PREVIEWS[entry.key];
  const addCommand = `forgejs ui:add ${entry.key}`;

  const copyCmd = () => {
    navigator.clipboard.writeText(addCommand);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  // Find neighbors for prev/next nav
  const idx = COMPONENTS_MANIFEST.findIndex((c) => c.key === entry.key);
  const prev = idx > 0 ? COMPONENTS_MANIFEST[idx - 1] : null;
  const next = idx < COMPONENTS_MANIFEST.length - 1 ? COMPONENTS_MANIFEST[idx + 1] : null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <div className="mx-auto max-w-4xl px-6 py-16">
        <Link to="/components" className="text-sm font-medium text-slate-500 hover:text-slate-900">
          &larr; Back to components
        </Link>

        {/* header */}
        <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold tracking-tight text-slate-900">{entry.title}</h1>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  source
                    ? "bg-green-50 text-green-700 ring-1 ring-green-200"
                    : "bg-slate-100 text-slate-500 ring-1 ring-slate-200"
                }`}
              >
                {source ? "✓ Installed" : "Available"}
              </span>
            </div>
            <p className="mt-2 text-slate-500">{entry.description}</p>
            <div className="mt-2 flex items-center gap-3">
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium capitalize text-slate-600">
                {entry.category}
              </span>
              {entry.dependsOn?.length ? (
                <span className="text-xs text-slate-400">
                  Depends on:{" "}
                  {entry.dependsOn.map((d, i) => (
                    <span key={d}>
                      {i > 0 && ", "}
                      <Link to={`/components/${d}`} className="text-slate-500 underline hover:text-slate-700">
                        {d}
                      </Link>
                    </span>
                  ))}
                </span>
              ) : null}
            </div>
          </div>

          {/* install command */}
          <div className="flex items-center gap-2">
            <code className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white">
              {addCommand}
            </code>
            <button
              onClick={copyCmd}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50"
            >
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
        </div>

        {/* visual preview */}
        {hasPreview && (
          <div className="mt-10">
            <div className="flex items-center gap-1 border-b border-slate-200">
              <button
                onClick={() => setTab("preview")}
                className={`px-4 py-2 text-sm font-medium transition-colors ${
                  tab === "preview"
                    ? "border-b-2 border-slate-900 text-slate-900"
                    : "text-slate-400 hover:text-slate-600"
                }`}
              >
                Preview
              </button>
              {source && (
                <button
                  onClick={() => setTab("code")}
                  className={`px-4 py-2 text-sm font-medium transition-colors ${
                    tab === "code"
                      ? "border-b-2 border-slate-900 text-slate-900"
                      : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  Source Code
                </button>
              )}
            </div>

            {tab === "preview" ? (
              <div className="mt-4 flex items-center justify-center rounded-xl border border-slate-200 bg-[radial-gradient(circle,_#f8fafc_1px,_transparent_1px)] bg-[length:16px_16px] p-12">
                <div className="w-full max-w-sm">
                  <ComponentPreview componentKey={entry.key} />
                </div>
              </div>
            ) : source ? (
              <div className="mt-4">
                <div className="flex items-center justify-between rounded-t-xl border border-b-0 border-slate-200 bg-slate-50 px-4 py-2">
                  <span className="text-sm font-medium text-slate-600">
                    apps/web/src/components/ui/{entry.file}
                  </span>
                </div>
                <pre className="max-h-[36rem] overflow-auto rounded-b-xl border border-slate-200 bg-slate-950 p-4 text-sm leading-relaxed text-slate-100">
                  <code>{source}</code>
                </pre>
              </div>
            ) : null}
          </div>
        )}

        {/* source code if no preview tabs (not installed, no preview) */}
        {!hasPreview && source && (
          <div className="mt-10">
            <p className="text-sm font-medium text-slate-700">
              Source &mdash; apps/web/src/components/ui/{entry.file}
            </p>
            <pre className="mt-2 max-h-[32rem] overflow-auto rounded-xl border border-slate-200 bg-slate-950 p-4 text-sm leading-relaxed text-slate-100">
              <code>{source}</code>
            </pre>
          </div>
        )}

        {/* not installed prompt */}
        {!source && (
          <div className="mt-10 rounded-xl border border-slate-200 bg-slate-50 p-6 text-center">
            <p className="text-sm text-slate-600">Not installed in this project yet. Pull it in with:</p>
            <div className="mx-auto mt-3 inline-flex items-center gap-2">
              <code className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white">
                {addCommand}
              </code>
              <button
                onClick={copyCmd}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-600 hover:border-slate-300"
              >
                {copied ? "Copied!" : "Copy"}
              </button>
            </div>
          </div>
        )}

        {/* prev/next navigation */}
        <div className="mt-12 flex items-center justify-between border-t border-slate-200 pt-6">
          {prev ? (
            <Link
              to={`/components/${prev.key}`}
              className="group flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900"
            >
              <span>&larr;</span>
              <div>
                <div className="text-xs text-slate-400 group-hover:text-slate-500">Previous</div>
                <div className="font-medium">{prev.title}</div>
              </div>
            </Link>
          ) : (
            <div />
          )}
          {next ? (
            <Link
              to={`/components/${next.key}`}
              className="group flex items-center gap-2 text-right text-sm text-slate-500 hover:text-slate-900"
            >
              <div>
                <div className="text-xs text-slate-400 group-hover:text-slate-500">Next</div>
                <div className="font-medium">{next.title}</div>
              </div>
              <span>&rarr;</span>
            </Link>
          ) : (
            <div />
          )}
        </div>
      </div>
    </div>
  );
}
