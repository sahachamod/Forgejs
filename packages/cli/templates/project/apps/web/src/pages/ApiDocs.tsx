import { Link } from "react-router-dom";

/**
 * Embeds the live Swagger UI the API generates from route `schema` options
 * (see apps/api/src/plugins/docs.ts). In production this is disabled unless
 * API_DOCS_ENABLED=true is set, so the iframe will 404 there by design.
 */
export default function ApiDocs() {
  return (
    <div className="flex h-screen flex-col bg-white">
      <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
        <div>
          <Link to="/" className="text-sm font-medium text-slate-500 hover:text-slate-900">
            &larr; Back home
          </Link>
          <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-900">API reference</h1>
        </div>
        <a
          href="/docs"
          target="_blank"
          rel="noreferrer"
          className="text-sm font-medium text-slate-500 hover:text-slate-900"
        >
          Open in new tab &#8599;
        </a>
      </div>
      <iframe title="API docs" src="/docs" className="h-full w-full flex-1 border-0" />
    </div>
  );
}
