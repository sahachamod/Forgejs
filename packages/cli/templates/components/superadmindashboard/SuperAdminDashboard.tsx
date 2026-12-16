import { useState } from "react";
import { cn } from "@/lib/cn";

export interface SuperAdminDashboardProps {
  appName?: string;
  className?: string;
}

const kpi = [
  { label: "Total Revenue", value: "$284,520", change: "+18.2%", up: true },
  { label: "Active Users", value: "45,231", change: "+12.8%", up: true },
  { label: "Server Uptime", value: "99.98%", change: "+0.02%", up: true },
  { label: "Support Tickets", value: "23", change: "-34%", up: true },
];

const servers = [
  { name: "api-prod-01", cpu: 42, mem: 68, status: "healthy" },
  { name: "api-prod-02", cpu: 38, mem: 55, status: "healthy" },
  { name: "worker-01", cpu: 87, mem: 91, status: "warning" },
  { name: "db-primary", cpu: 56, mem: 72, status: "healthy" },
  { name: "db-replica", cpu: 12, mem: 45, status: "healthy" },
  { name: "cache-01", cpu: 22, mem: 34, status: "healthy" },
];

const tenants = [
  { name: "Acme Corp", plan: "Enterprise", users: 1250, mrr: "$12,500", status: "Active" },
  { name: "Globex Inc", plan: "Pro", users: 340, mrr: "$3,400", status: "Active" },
  { name: "Initech", plan: "Enterprise", users: 890, mrr: "$8,900", status: "Active" },
  { name: "Umbrella Co", plan: "Starter", users: 45, mrr: "$450", status: "Trial" },
  { name: "Stark Industries", plan: "Enterprise", users: 2100, mrr: "$21,000", status: "Active" },
];

const revData = [42, 48, 55, 51, 60, 65, 58, 72, 68, 78, 82, 95];
const mo = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const donutData = [
  { label: "Enterprise", pct: 55, color: "bg-slate-800" },
  { label: "Pro", pct: 30, color: "bg-slate-500" },
  { label: "Starter", pct: 15, color: "bg-slate-300" },
];

export function SuperAdminDashboard({ appName = "SuperAdmin", className }: SuperAdminDashboardProps) {
  const [tab, setTab] = useState<"overview" | "tenants" | "infra">("overview");

  const tabs = [
    { id: "overview" as const, label: "Overview" },
    { id: "tenants" as const, label: "Tenants" },
    { id: "infra" as const, label: "Infrastructure" },
  ];

  return (
    <div className={cn("min-h-screen bg-slate-50", className)}>
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900"><span className="text-sm font-bold text-white">{appName.charAt(0)}</span></div>
            <span className="font-bold text-slate-900">{appName}</span>
            <span className="rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-700">SUPER ADMIN</span>
          </div>
          <div className="flex items-center gap-3">
            <button className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 transition">System Logs</button>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-800 text-xs font-bold text-white">SA</div>
          </div>
        </div>
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex gap-6 border-t border-slate-100">
            {tabs.map((t) => (
              <button key={t.id} onClick={() => setTab(t.id)} className={cn("border-b-2 py-2.5 text-sm font-medium transition", tab === t.id ? "border-slate-900 text-slate-900" : "border-transparent text-slate-400 hover:text-slate-600")}>{t.label}</button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl p-6">
        {/* Overview */}
        {tab === "overview" && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {kpi.map((k) => (
                <div key={k.label} className="rounded-xl border border-slate-200 bg-white p-5">
                  <span className="text-xs font-medium text-slate-500">{k.label}</span>
                  <div className="mt-1 text-2xl font-bold text-slate-900">{k.value}</div>
                  <div className={cn("mt-1 text-xs font-medium", k.up ? "text-emerald-600" : "text-red-500")}>{k.change}</div>
                </div>
              ))}
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-3">
              {/* Revenue chart */}
              <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-2">
                <h2 className="text-sm font-semibold text-slate-900">Revenue Trend</h2>
                <div className="mt-4 flex items-end gap-2" style={{ height: 200 }}>
                  {revData.map((h, i) => (
                    <div key={i} className="flex flex-1 flex-col items-center gap-1">
                      <div className="w-full rounded-t bg-slate-800 transition hover:bg-slate-700" style={{ height: `${h}%` }} />
                      <span className="text-[10px] text-slate-400">{mo[i]}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Plan distribution */}
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <h2 className="text-sm font-semibold text-slate-900">Plan Distribution</h2>
                <div className="mt-6 flex justify-center">
                  <div className="relative h-32 w-32">
                    <svg viewBox="0 0 36 36" className="h-32 w-32 -rotate-90">
                      <circle cx="18" cy="18" r="15.9" fill="none" stroke="#e2e8f0" strokeWidth="3" />
                      <circle cx="18" cy="18" r="15.9" fill="none" stroke="#1e293b" strokeWidth="3" strokeDasharray="55 45" strokeDashoffset="0" />
                      <circle cx="18" cy="18" r="15.9" fill="none" stroke="#64748b" strokeWidth="3" strokeDasharray="30 70" strokeDashoffset="-55" />
                      <circle cx="18" cy="18" r="15.9" fill="none" stroke="#cbd5e1" strokeWidth="3" strokeDasharray="15 85" strokeDashoffset="-85" />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-lg font-bold text-slate-900">100%</span>
                      <span className="text-[10px] text-slate-400">Total</span>
                    </div>
                  </div>
                </div>
                <div className="mt-4 space-y-2">
                  {donutData.map((d) => (
                    <div key={d.label} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={cn("h-2.5 w-2.5 rounded-full", d.color)} />
                        <span className="text-xs text-slate-600">{d.label}</span>
                      </div>
                      <span className="text-xs font-medium text-slate-900">{d.pct}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {/* Tenants */}
        {tab === "tenants" && (
          <div className="rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
              <h2 className="text-sm font-semibold text-slate-900">All Tenants</h2>
              <button className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 transition">Add Tenant</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead><tr className="border-b border-slate-100 text-xs text-slate-500">
                  <th className="px-5 py-2.5 font-medium">Organization</th><th className="px-5 py-2.5 font-medium">Plan</th><th className="px-5 py-2.5 font-medium">Users</th><th className="px-5 py-2.5 font-medium">MRR</th><th className="px-5 py-2.5 font-medium">Status</th>
                </tr></thead>
                <tbody>
                  {tenants.map((t) => (
                    <tr key={t.name} className="border-b border-slate-50 last:border-0 hover:bg-slate-50 transition">
                      <td className="px-5 py-3 font-medium text-slate-900">{t.name}</td>
                      <td className="px-5 py-3"><span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">{t.plan}</span></td>
                      <td className="px-5 py-3 text-slate-600">{t.users.toLocaleString()}</td>
                      <td className="px-5 py-3 font-medium text-slate-900">{t.mrr}</td>
                      <td className="px-5 py-3"><span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", t.status === "Active" ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600")}>{t.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Infrastructure */}
        {tab === "infra" && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {servers.map((s) => (
              <div key={s.name} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-900">{s.name}</span>
                  <span className={cn("h-2 w-2 rounded-full", s.status === "healthy" ? "bg-emerald-400" : "bg-amber-400")} />
                </div>
                <div className="mt-4 space-y-3">
                  <div>
                    <div className="flex justify-between text-xs"><span className="text-slate-500">CPU</span><span className="font-medium text-slate-700">{s.cpu}%</span></div>
                    <div className="mt-1 h-1.5 rounded-full bg-slate-100"><div className={cn("h-1.5 rounded-full transition", s.cpu > 80 ? "bg-amber-500" : "bg-slate-700")} style={{ width: `${s.cpu}%` }} /></div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs"><span className="text-slate-500">Memory</span><span className="font-medium text-slate-700">{s.mem}%</span></div>
                    <div className="mt-1 h-1.5 rounded-full bg-slate-100"><div className={cn("h-1.5 rounded-full transition", s.mem > 80 ? "bg-red-500" : "bg-slate-700")} style={{ width: `${s.mem}%` }} /></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
