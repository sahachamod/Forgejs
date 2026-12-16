import { useState } from "react";
import { cn } from "@/lib/cn";

export interface AdminDashboardProps {
  appName?: string;
  className?: string;
}

const stats = [
  { label: "Total Users", value: "12,847", change: "+12.5%", up: true, icon: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" },
  { label: "Revenue", value: "$48,290", change: "+8.2%", up: true, icon: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" },
  { label: "Active Sessions", value: "1,024", change: "-2.1%", up: false, icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" },
  { label: "Conversion", value: "3.24%", change: "+0.8%", up: true, icon: "M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" },
];

const recentUsers = [
  { name: "Alice Johnson", email: "alice@example.com", role: "Admin", status: "Active", joined: "Dec 14, 2026" },
  { name: "Bob Smith", email: "bob@example.com", role: "Editor", status: "Active", joined: "Dec 13, 2026" },
  { name: "Carol Davis", email: "carol@example.com", role: "Viewer", status: "Pending", joined: "Dec 12, 2026" },
  { name: "Dan Lee", email: "dan@example.com", role: "Editor", status: "Active", joined: "Dec 11, 2026" },
  { name: "Eve Martinez", email: "eve@example.com", role: "Viewer", status: "Suspended", joined: "Dec 10, 2026" },
];

const activityLog = [
  { action: "User alice@example.com updated profile settings", time: "2 min ago" },
  { action: "New user bob@example.com registered", time: "15 min ago" },
  { action: "Post #1234 published by dan@example.com", time: "1 hr ago" },
  { action: "System backup completed successfully", time: "3 hrs ago" },
  { action: "Role changed for carol@example.com to Viewer", time: "5 hrs ago" },
];

const chartBars = [65, 40, 80, 55, 90, 70, 45, 85, 60, 75, 50, 95];
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function AdminDashboard({ appName = "Admin", className }: AdminDashboardProps) {
  const [sideOpen, setSideOpen] = useState(true);
  const navItems = [
    { label: "Dashboard", active: true, icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" },
    { label: "Users", icon: "M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" },
    { label: "Content", icon: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" },
    { label: "Analytics", icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" },
    { label: "Settings", icon: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" },
  ];

  return (
    <div className={cn("flex h-screen bg-slate-50", className)}>
      {/* Sidebar */}
      <aside className={cn("flex flex-col border-r border-slate-200 bg-white transition-all duration-200", sideOpen ? "w-56" : "w-16")}>
        <div className="flex h-14 items-center gap-2 border-b border-slate-100 px-4">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900"><span className="text-sm font-bold text-white">{appName.charAt(0)}</span></div>
          {sideOpen && <span className="font-bold text-slate-900 truncate">{appName}</span>}
        </div>
        <nav className="flex-1 space-y-0.5 p-2">
          {navItems.map((n) => (
            <button key={n.label} className={cn("flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition", n.active ? "bg-slate-100 font-medium text-slate-900" : "text-slate-500 hover:bg-slate-50 hover:text-slate-700")}>
              <svg className="h-4.5 w-4.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={n.icon} /></svg>
              {sideOpen && <span className="truncate">{n.label}</span>}
            </button>
          ))}
        </nav>
        <button onClick={() => setSideOpen(!sideOpen)} className="m-2 flex items-center justify-center rounded-lg border border-slate-200 py-1.5 text-slate-400 hover:text-slate-600 transition">
          <svg className={cn("h-4 w-4 transition", !sideOpen && "rotate-180")} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      </aside>

      {/* Main */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-6">
          <h1 className="text-lg font-bold text-slate-900">Dashboard</h1>
          <div className="flex items-center gap-3">
            <div className="relative">
              <input placeholder="Search..." className="w-56 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 pl-8 text-sm outline-none focus:border-slate-300" />
              <svg className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </div>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-600">A</div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {/* Stats */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((s) => (
              <div key={s.label} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500">{s.label}</span>
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100">
                    <svg className="h-4 w-4 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={s.icon} /></svg>
                  </div>
                </div>
                <div className="mt-2 text-2xl font-bold text-slate-900">{s.value}</div>
                <div className={cn("mt-1 text-xs font-medium", s.up ? "text-emerald-600" : "text-red-500")}>{s.change} from last month</div>
              </div>
            ))}
          </div>

          {/* Chart + Activity */}
          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-2">
              <h2 className="text-sm font-semibold text-slate-900">Monthly Revenue</h2>
              <div className="mt-4 flex items-end gap-2" style={{ height: 180 }}>
                {chartBars.map((h, i) => (
                  <div key={i} className="flex flex-1 flex-col items-center gap-1">
                    <div className="w-full rounded-t bg-slate-800 transition hover:bg-slate-700" style={{ height: `${h}%` }} />
                    <span className="text-[10px] text-slate-400">{months[i]}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="text-sm font-semibold text-slate-900">Recent Activity</h2>
              <div className="mt-3 space-y-3">
                {activityLog.map((a, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-300" />
                    <div>
                      <p className="text-xs text-slate-600">{a.action}</p>
                      <p className="text-[10px] text-slate-400">{a.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Users table */}
          <div className="mt-6 rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
              <h2 className="text-sm font-semibold text-slate-900">Recent Users</h2>
              <button className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 transition">View All</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead><tr className="border-b border-slate-100 text-xs text-slate-500">
                  <th className="px-5 py-2.5 font-medium">Name</th><th className="px-5 py-2.5 font-medium">Email</th><th className="px-5 py-2.5 font-medium">Role</th><th className="px-5 py-2.5 font-medium">Status</th><th className="px-5 py-2.5 font-medium">Joined</th>
                </tr></thead>
                <tbody>
                  {recentUsers.map((u) => (
                    <tr key={u.email} className="border-b border-slate-50 last:border-0">
                      <td className="px-5 py-2.5 font-medium text-slate-900">{u.name}</td>
                      <td className="px-5 py-2.5 text-slate-500">{u.email}</td>
                      <td className="px-5 py-2.5"><span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">{u.role}</span></td>
                      <td className="px-5 py-2.5"><span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", u.status === "Active" ? "bg-emerald-50 text-emerald-600" : u.status === "Pending" ? "bg-amber-50 text-amber-600" : "bg-red-50 text-red-500")}>{u.status}</span></td>
                      <td className="px-5 py-2.5 text-slate-400">{u.joined}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
