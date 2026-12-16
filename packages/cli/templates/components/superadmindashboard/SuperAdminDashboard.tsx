import { useState } from "react";
import { cn } from "@/lib/cn";

export interface SuperAdminDashboardProps {
  appName?: string;
  className?: string;
}

/* ------------------------------------------------------------------ */
/*  Icons (stroke, 24x24 viewBox)                                      */
/* ------------------------------------------------------------------ */
const I = ({ d, cls }: { d: string; cls?: string }) => (
  <svg className={cn("h-5 w-5 shrink-0", cls)} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const ico = {
  home: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
  users: "M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z",
  server: "M21.75 17.25v-.228a4.5 4.5 0 00-.12-1.03l-2.268-9.64a3.375 3.375 0 00-3.285-2.602H7.923a3.375 3.375 0 00-3.285 2.602l-2.268 9.64a4.5 4.5 0 00-.12 1.03v.228m19.5 0a3 3 0 01-3 3H5.25a3 3 0 01-3-3m19.5 0a3 3 0 00-3-3H5.25a3 3 0 00-3 3m16.5 0h.008v.008h-.008v-.008zm-3 0h.008v.008h-.008v-.008z",
  dollar: "M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  shield: "M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z",
  cog: "M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.241-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z",
  search: "M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z",
  bell: "M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0",
  bolt: "M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z",
  globe: "M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418",
  chevLeft: "M15.75 19.5L8.25 12l7.5-7.5",
  chart: "M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z",
  building: "M3.75 21h16.5M4.5 3h15M5.25 3v18m13.5-18v18M9 6.75h1.5m-1.5 3h1.5m-1.5 3h1.5m3-6H15m-1.5 3H15m-1.5 3H15M9 21v-3.375c0-.621.504-1.125 1.125-1.125h3.75c.621 0 1.125.504 1.125 1.125V21",
  clock: "M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z",
  arrowUp: "M4.5 10.5L12 3m0 0l7.5 7.5M12 3v18",
  doc: "M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z",
};

/* ------------------------------------------------------------------ */
/*  Sidebar nav config                                                 */
/* ------------------------------------------------------------------ */
const NAV = [
  { id: "overview", label: "Overview", icon: ico.home },
  { id: "tenants", label: "Tenants", icon: ico.building },
  { id: "infra", label: "Infrastructure", icon: ico.server },
  { id: "billing", label: "Billing", icon: ico.dollar },
  { id: "security", label: "Security", icon: ico.shield },
  { id: "settings", label: "Settings", icon: ico.cog },
];

/* ------------------------------------------------------------------ */
/*  Mini bar chart for KPI cards                                       */
/* ------------------------------------------------------------------ */
function MiniBars({ data, color }: { data: number[]; color: string }) {
  const max = Math.max(...data);
  return (
    <svg width="84" height="48" viewBox="0 0 84 48" className="shrink-0">
      {data.map((v, i) => {
        const h = (v / max) * 36;
        return (
          <rect key={i} x={i * 12} y={48 - h} width="8" height={h} rx="2" fill={color} opacity={i === data.length - 1 ? 1 : 0.25 + (i / data.length) * 0.5} />
        );
      })}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  SVG Area chart                                                     */
/* ------------------------------------------------------------------ */
function AreaChart({ data, labels, h = 220 }: { data: number[]; labels: string[]; h?: number }) {
  const max = Math.max(...data) * 1.15;
  const W = 100, H = 60;
  const pts = data.map((d, i) => [i / (data.length - 1) * W, H - (d / max) * H] as const);
  const line = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(2)},${p[1].toFixed(2)}`).join(" ");
  const area = `${line} L${W},${H} L0,${H} Z`;
  const yTicks = [0, 0.25, 0.5, 0.75, 1];
  const yLabels = yTicks.map((f) => `$${Math.round(max * (1 - f) / 1000)}K`);

  return (
    <div className="mt-2">
      <div className="flex">
        {/* Y-axis labels */}
        <div className="flex flex-col justify-between pr-2 shrink-0" style={{ height: h }}>
          {yLabels.map((l, i) => (
            <span key={i} className="text-[11px] text-slate-400 text-right w-10 leading-none">{l}</span>
          ))}
        </div>
        {/* Chart area */}
        <div className="flex-1 relative" style={{ height: h }}>
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
            <defs>
              <linearGradient id="sa-grad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.01" />
              </linearGradient>
            </defs>
            {yTicks.map((f) => (
              <line key={f} x1="0" y1={H * f} x2={W} y2={H * f} stroke="#e2e8f0" strokeWidth="0.25" />
            ))}
            <path d={area} fill="url(#sa-grad)" />
            <path d={line} fill="none" stroke="#3b82f6" strokeWidth="0.8" strokeLinecap="round" strokeLinejoin="round" />
            {pts.map((p, i) => (
              <circle key={i} cx={p[0]} cy={p[1]} r="0.8" fill="#3b82f6" />
            ))}
          </svg>
        </div>
      </div>
      {/* X-axis labels (outside SVG to avoid stretching) */}
      <div className="flex justify-between pl-12 mt-2">
        {labels.map((l) => (
          <span key={l} className="text-[11px] text-slate-400">{l}</span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Donut chart                                                        */
/* ------------------------------------------------------------------ */
function Donut({ segments, center, label }: { segments: { value: number; color: string }[]; center: string; label: string }) {
  const total = segments.reduce((s, x) => s + x.value, 0);
  const r = 42, cx = 60, cy = 60, sw = 14;
  const circ = 2 * Math.PI * r;
  let offset = 0;

  return (
    <svg width="120" height="120" viewBox="0 0 120 120" className="mx-auto">
      {segments.map((seg, i) => {
        const pct = seg.value / total;
        const dash = circ * pct;
        const gap = circ - dash;
        const rot = offset * 360 - 90;
        offset += pct;
        return (
          <circle key={i} cx={cx} cy={cy} r={r} fill="none" stroke={seg.color} strokeWidth={sw} strokeDasharray={`${dash} ${gap}`} transform={`rotate(${rot} ${cx} ${cy})`} strokeLinecap="round" className="transition-all duration-500" />
        );
      })}
      <text x={cx} y={cy - 4} textAnchor="middle" className="text-sm font-bold" fill="#1e293b">{center}</text>
      <text x={cx} y={cy + 10} textAnchor="middle" className="text-[9px]" fill="#94a3b8">{label}</text>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/* ------------------------------------------------------------------ */
const KPI = [
  { label: "Annual Revenue", value: "$3.42M", change: "+18.4%", sub: "vs last month", up: true, iconD: ico.dollar, iconBg: "bg-blue-50", iconC: "text-blue-500", bars: [30, 45, 35, 50, 42, 55, 70], barC: "#3b82f6" },
  { label: "Active Tenants", value: "284", change: "+12", sub: "vs last month", up: true, iconD: ico.building, iconBg: "bg-emerald-50", iconC: "text-emerald-500", bars: [20, 25, 30, 28, 35, 32, 40], barC: "#10b981" },
  { label: "Platform Users", value: "45,231", change: "+2,841", sub: "vs last month", up: true, iconD: ico.users, iconBg: "bg-amber-50", iconC: "text-amber-500", bars: [40, 35, 50, 45, 55, 60, 65], barC: "#f59e0b" },
  { label: "Uptime", value: "99.97%", change: "All systems go", sub: "", up: true, iconD: ico.globe, iconBg: "bg-cyan-50", iconC: "text-cyan-500", bars: [60, 58, 62, 60, 63, 61, 64], barC: "#06b6d4" },
];

const REVENUE = [28, 32, 30, 35, 38, 42, 45, 50, 55, 58, 65, 72];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const PLAN_SEGS = [
  { name: "Enterprise", mrr: "$58.2K", pct: 76, value: 58200, color: "#3b82f6" },
  { name: "Pro", mrr: "$12.7K", pct: 17, value: 12700, color: "#10b981" },
  { name: "Starter", mrr: "$0.9K", pct: 1, value: 900, color: "#94a3b8" },
  { name: "Trial", mrr: "$0.5K", pct: 1, value: 500, color: "#f59e0b" },
];

const SERVICES = [
  { name: "API", status: "Operational", dot: "bg-emerald-500", ms: "12ms", uptime: 99.9, color: "bg-emerald-500" },
  { name: "Database", status: "Operational", dot: "bg-emerald-500", ms: "8ms", uptime: 99.8, color: "bg-emerald-500" },
  { name: "Workers", status: "Degraded", dot: "bg-amber-500", ms: "245ms", uptime: 97.2, color: "bg-amber-500" },
  { name: "CDN", status: "Operational", dot: "bg-emerald-500", ms: "4ms", uptime: 99.99, color: "bg-emerald-500" },
];

const ACTIVITY = [
  { title: "Stark Industries upgraded to Enterprise", time: "2 min ago", bg: "bg-blue-50", tc: "text-blue-500", d: ico.arrowUp },
  { title: "New tenant Soylent Corp started trial", time: "1 hr ago", bg: "bg-emerald-50", tc: "text-emerald-500", d: ico.building },
  { title: "worker-01 CPU spike resolved", time: "3 hrs ago", bg: "bg-amber-50", tc: "text-amber-500", d: ico.server },
  { title: "Monthly invoices generated (284)", time: "6 hrs ago", bg: "bg-violet-50", tc: "text-violet-500", d: ico.doc },
  { title: "Security audit completed", time: "12 hrs ago", bg: "bg-cyan-50", tc: "text-cyan-500", d: ico.shield },
];

const TENANTS = [
  { name: "Acme Corp", domain: "acme.io", plan: "Enterprise", planC: "bg-blue-50 text-blue-600", users: 342, mrr: "$4,200", storage: 72, status: "Active", statusC: "bg-emerald-50 text-emerald-600" },
  { name: "Globex Inc", domain: "globex.com", plan: "Pro", planC: "bg-emerald-50 text-emerald-600", users: 128, mrr: "$1,800", storage: 45, status: "Active", statusC: "bg-emerald-50 text-emerald-600" },
  { name: "Stark Industries", domain: "stark.dev", plan: "Enterprise", planC: "bg-blue-50 text-blue-600", users: 856, mrr: "$8,500", storage: 89, status: "Active", statusC: "bg-emerald-50 text-emerald-600" },
  { name: "Soylent Corp", domain: "soylent.co", plan: "Trial", planC: "bg-amber-50 text-amber-600", users: 12, mrr: "$0", storage: 8, status: "Trial", statusC: "bg-amber-50 text-amber-600" },
  { name: "Umbrella LLC", domain: "umbrella.net", plan: "Starter", planC: "bg-slate-100 text-slate-600", users: 24, mrr: "$49", storage: 15, status: "Active", statusC: "bg-emerald-50 text-emerald-600" },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */
export function SuperAdminDashboard({ appName = "Platform", className }: SuperAdminDashboardProps) {
  const [sideOpen, setSideOpen] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [tab, setTab] = useState("overview");
  const [rangeSel, setRangeSel] = useState<"6M" | "1Y">("1Y");

  const pickTab = (id: string) => { setTab(id); setMobileMenu(false); };

  return (
    <div className={cn("flex h-screen bg-gray-50 font-sans text-slate-800", className)}>
      {/* ==================== Mobile overlay ==================== */}
      {mobileMenu && (
        <div className="fixed inset-0 z-40 bg-black/30 lg:hidden" onClick={() => setMobileMenu(false)} />
      )}

      {/* ==================== Sidebar ==================== */}
      <aside className={cn(
        "flex flex-col bg-white border-r border-slate-100 transition-all duration-300 z-50",
        "fixed inset-y-0 left-0 lg:static",
        mobileMenu ? "translate-x-0 w-60" : "-translate-x-full lg:translate-x-0",
        !mobileMenu && (sideOpen ? "lg:w-60" : "lg:w-[68px]"),
      )}>
        {/* Logo */}
        <div className="flex h-16 items-center gap-3 px-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-800">
            <span className="text-sm font-bold text-white">{appName.charAt(0)}</span>
          </div>
          {(sideOpen || mobileMenu) && (
            <div className="min-w-0">
              <span className="block truncate text-sm font-bold text-slate-800">{appName}</span>
              <span className="block text-[10px] font-medium text-slate-500">Super Admin</span>
            </div>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-2 pt-4">
          {(sideOpen || mobileMenu) && <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-slate-300">Platform</p>}
          <div className="space-y-1">
            {NAV.map((n) => (
              <button
                key={n.id}
                onClick={() => pickTab(n.id)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all",
                  tab === n.id
                    ? "border-l-[3px] border-slate-800 bg-slate-50 font-medium text-slate-800"
                    : "border-l-[3px] border-transparent text-slate-400 hover:bg-slate-50 hover:text-slate-600"
                )}
              >
                <I d={n.icon} cls={tab === n.id ? "text-slate-700" : "text-slate-400"} />
                {(sideOpen || mobileMenu) && <span className="truncate">{n.label}</span>}
              </button>
            ))}
          </div>
        </nav>

        {/* User profile */}
        {(sideOpen || mobileMenu) && (
          <div className="border-t border-slate-100 p-3">
            <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-700 text-xs font-bold text-white">SA</div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-800">Admin User</p>
                <p className="truncate text-[11px] text-slate-400">admin@platform.io</p>
              </div>
            </div>
          </div>
        )}

        {/* Collapse (desktop only) */}
        <button onClick={() => setSideOpen(!sideOpen)} className="m-2 hidden lg:flex items-center justify-center rounded-lg border border-slate-100 py-2 text-slate-400 transition hover:bg-slate-50 hover:text-slate-600">
          <I d={ico.chevLeft} cls={cn("transition-transform", !sideOpen && "rotate-180")} />
        </button>
      </aside>

      {/* ==================== Main ==================== */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="flex h-14 sm:h-16 items-center justify-between border-b border-slate-100 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            {/* Hamburger (mobile) */}
            <button onClick={() => setMobileMenu(true)} className="lg:hidden rounded-lg p-1.5 text-slate-500 hover:bg-slate-100">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" d="M4 6h16M4 12h16M4 18h16" /></svg>
            </button>
            <h1 className="text-base sm:text-lg font-bold text-slate-800 capitalize">{tab === "infra" ? "Infrastructure" : tab}</h1>
            <span className="hidden sm:inline rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600">SUPER ADMIN</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <div className="relative hidden md:block">
              <I d={ico.search} cls="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300 h-4 w-4" />
              <input placeholder="Search platform..." className="w-44 lg:w-56 rounded-full border border-slate-200 bg-slate-50/80 py-2 pl-9 pr-4 text-sm outline-none transition focus:border-slate-300 focus:ring-2 focus:ring-slate-100" />
            </div>
            {/* Search icon (mobile) */}
            <button className="md:hidden rounded-full p-2 text-slate-400 hover:bg-slate-100">
              <I d={ico.search} cls="h-5 w-5" />
            </button>
            <button className="relative rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600">
              <I d={ico.bell} />
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">3</span>
            </button>
            <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-slate-700 text-xs font-bold text-white">SA</div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          {/* KPI Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 mb-5 sm:mb-6">
            {KPI.map((k) => (
              <div key={k.label} className="flex items-center justify-between rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg", k.iconBg)}>
                      <I d={k.iconD} cls={cn("h-4 w-4", k.iconC)} />
                    </div>
                    <span className="text-xs text-slate-400">{k.label}</span>
                  </div>
                  <p className="text-xl sm:text-2xl font-bold text-slate-800 mt-2">{k.value}</p>
                  <p className="mt-1 text-xs">
                    <span className={k.up ? "text-emerald-500" : "text-red-500"}>
                      {k.up ? "↑" : "↓"} {k.change}
                    </span>
                    {k.sub && <span className="text-slate-400"> {k.sub}</span>}
                  </p>
                </div>
                <MiniBars data={k.bars} color={k.barC} />
              </div>
            ))}
          </div>

          {/* Revenue + Donut row */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 sm:gap-5 mb-5 sm:mb-6">
            {/* Revenue Trend */}
            <div className="lg:col-span-3 rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
              <div className="flex items-center justify-between mb-1">
                <div>
                  <h2 className="text-base font-bold text-slate-800">Revenue Trend</h2>
                  <p className="text-xs text-slate-400">Monthly recurring revenue in $K</p>
                </div>
                <div className="flex rounded-lg border border-slate-200 overflow-hidden">
                  {(["6M", "1Y"] as const).map((r) => (
                    <button key={r} onClick={() => setRangeSel(r)} className={cn("px-3 py-1 text-xs font-medium transition", rangeSel === r ? "bg-slate-800 text-white" : "text-slate-500 hover:bg-slate-50")}>
                      {r}
                    </button>
                  ))}
                </div>
              </div>
              <AreaChart data={REVENUE.map(d => d * 1000)} labels={MONTHS} h={220} />
            </div>

            {/* Plan Distribution */}
            <div className="lg:col-span-2 rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
              <h2 className="text-base font-bold text-slate-800">Plan Distribution</h2>
              <p className="text-xs text-slate-400 mb-3">MRR breakdown by tier</p>
              <Donut
                segments={PLAN_SEGS.map(s => ({ value: s.value, color: s.color }))}
                center="$72.3K"
                label="Total MRR"
              />
              <div className="mt-4 space-y-3">
                {PLAN_SEGS.map((s) => (
                  <div key={s.name}>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                        <span className="text-slate-600">{s.name}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-medium text-slate-800">{s.mrr}</span>
                        <span className="text-xs text-slate-400 w-8 text-right">{s.pct}%</span>
                      </div>
                    </div>
                    <div className="mt-1 h-1 w-full rounded-full bg-slate-100">
                      <div className="h-1 rounded-full transition-all duration-500" style={{ width: `${s.pct}%`, backgroundColor: s.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* System Health + Activity */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 mb-5 sm:mb-6">
            {/* System Health */}
            <div className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
              <h2 className="text-base font-bold text-slate-800 mb-4">System Health</h2>
              <div className="grid grid-cols-2 gap-3">
                {SERVICES.map((s) => (
                  <div key={s.name} className="rounded-xl border border-slate-100 p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-semibold text-slate-700">{s.name}</span>
                      <span className={cn("h-2.5 w-2.5 rounded-full", s.dot)} />
                    </div>
                    <p className={cn("text-xs mb-1", s.status === "Degraded" ? "text-amber-500" : "text-emerald-500")}>{s.status}</p>
                    <p className="text-[11px] text-slate-400 mb-2">Response: {s.ms}</p>
                    <div className="h-1 w-full rounded-full bg-slate-100">
                      <div className={cn("h-1 rounded-full", s.color)} style={{ width: `${s.uptime}%` }} />
                    </div>
                    <p className="mt-1 text-[10px] text-slate-400">{s.uptime}% uptime</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Activity */}
            <div className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-base font-bold text-slate-800">Recent Activity</h2>
                <button className="text-xs font-medium text-slate-600 hover:text-slate-800">View all</button>
              </div>
              <div className="space-y-0">
                {ACTIVITY.map((a, i) => (
                  <div key={i} className={cn("flex items-center gap-3 py-3", i < ACTIVITY.length - 1 && "border-b border-slate-50")}>
                    <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full", a.bg)}>
                      <I d={a.d} cls={cn("h-4 w-4", a.tc)} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-slate-700 truncate">{a.title}</p>
                      <p className="text-[11px] text-slate-400">{a.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Tenants Table */}
          <div className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-800">Tenants</h2>
              <button className="text-xs font-medium text-slate-600 hover:text-slate-800">View all</button>
            </div>
            {/* Mobile card list */}
            <div className="space-y-3 md:hidden">
              {TENANTS.map((t, i) => (
                <div key={i} className="rounded-xl border border-slate-100 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-500">{t.name.charAt(0)}</div>
                      <div><p className="font-medium text-slate-800">{t.name}</p><p className="text-[11px] text-slate-400">{t.domain}</p></div>
                    </div>
                    <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium", t.statusC)}>{t.status}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div><p className="text-[10px] text-slate-400">Plan</p><span className={cn("inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium mt-0.5", t.planC)}>{t.plan}</span></div>
                    <div><p className="text-[10px] text-slate-400">Users</p><p className="text-sm font-medium text-slate-700">{t.users}</p></div>
                    <div><p className="text-[10px] text-slate-400">MRR</p><p className="text-sm font-medium text-slate-800">{t.mrr}</p></div>
                  </div>
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1"><span>Storage</span><span>{t.storage}%</span></div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100"><div className={cn("h-1.5 rounded-full", t.storage > 80 ? "bg-amber-500" : "bg-blue-500")} style={{ width: `${t.storage}%` }} /></div>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-left text-xs font-medium text-slate-400">
                    <th className="pb-3 pr-4">Tenant</th>
                    <th className="pb-3 pr-4">Plan</th>
                    <th className="pb-3 pr-4">Users</th>
                    <th className="pb-3 pr-4">MRR</th>
                    <th className="pb-3 pr-4 w-36">Storage</th>
                    <th className="pb-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {TENANTS.map((t, i) => (
                    <tr key={i} className="border-b border-slate-50 last:border-0">
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-500">
                            {t.name.charAt(0)}
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-slate-800 truncate">{t.name}</p>
                            <p className="text-[11px] text-slate-400">{t.domain}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium", t.planC)}>{t.plan}</span>
                      </td>
                      <td className="py-3.5 pr-4 text-slate-600">{t.users}</td>
                      <td className="py-3.5 pr-4 font-medium text-slate-800">{t.mrr}</td>
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-full rounded-full bg-slate-100">
                            <div className={cn("h-1.5 rounded-full", t.storage > 80 ? "bg-amber-500" : "bg-blue-500")} style={{ width: `${t.storage}%` }} />
                          </div>
                          <span className="text-[11px] text-slate-400 w-8 text-right">{t.storage}%</span>
                        </div>
                      </td>
                      <td className="py-3.5">
                        <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-medium", t.statusC)}>{t.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
              <span>Showing 5 of 284 tenants</span>
              <div className="flex items-center gap-1">
                <button className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-slate-400 hover:bg-slate-50">&lt;</button>
                <button className="rounded-lg bg-slate-800 px-2.5 py-1.5 text-white">1</button>
                <button className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-slate-500 hover:bg-slate-50">2</button>
                <button className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-slate-500 hover:bg-slate-50">3</button>
                <span className="px-1">...</span>
                <button className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-slate-500 hover:bg-slate-50">57</button>
                <button className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-slate-400 hover:bg-slate-50">&gt;</button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default SuperAdminDashboard;
