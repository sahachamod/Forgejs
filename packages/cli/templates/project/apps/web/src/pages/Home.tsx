import { useEffect, useState } from "react";

export default function Home() {
  const [status, setStatus] = useState<string>("checking...");

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((data) => setStatus(data.status ?? "unknown"))
      .catch(() => setStatus("unreachable"));
  }, []);

  return (
    <div className="mx-auto max-w-2xl px-6 py-16">
      <h1 className="text-3xl font-bold tracking-tight text-slate-900">
        __APP_NAME__
      </h1>
      <p className="mt-2 text-slate-600">
        Built with <span className="font-semibold">ForgeJS</span>. API health: {" "}
        <span className="font-mono text-sm">{status}</span>
      </p>
      <p className="mt-6 text-sm text-slate-500">
        Run <code className="rounded bg-slate-100 px-1.5 py-0.5">forgejs ui:list</code> to see the
        20 prebuilt Tailwind components you can drop into this page.
      </p>
    </div>
  );
}
