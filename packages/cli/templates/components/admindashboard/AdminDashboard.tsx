import { useState } from "react";
import { cn } from "@/lib/cn";

export interface AdminDashboardProps {
  appName?: string;
  className?: string;
}

/* ------------------------------------------------------------------ */
/*  Inline SVG icon helper                                             */
/* ------------------------------------------------------------------ */
const I = ({ d, cls }: { d: string; cls?: string }) => (
  <svg className={cn("h-5 w-5 shrink-0", cls)} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const ico = {
  grid: "M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25a2.25 2.25 0 01-2.25-2.25v-2.25z",
  users: "M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z",
  inbox: "M21.75 9v.906a2.25 2.25 0 01-1.183 1.981l-6.478 3.488M2.25 9v.906a2.25 2.25 0 001.183 1.981l6.478 3.488m8.839 0l-.001.027a4.5 4.5 0 01-4.495 4.348h-.002a4.5 4.5 0 01-4.495-4.348l-.001-.027m8.994 0l-3.077-1.66a2.25 2.25 0 00-2.14 0l-3.077 1.66M2.25 9l8.954-5.108a2.25 2.25 0 012.092 0L22.25 9",
  heart: "M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z",
  list: "M8.25 6.75h12M8.25 12h12M8.25 17.25h12M3.75 6.75h.007v.008H3.75V6.75zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zM3.75 12h.007v.008H3.75V12zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm-.375 5.25h.007v.008H3.75v-.008zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z",
  cube: "M21 7.5l-9-5.25L3 7.5m18 0l-9 5.25m9-5.25v9l-9 5.25M3 7.5l9 5.25M3 7.5v9l9 5.25",
  tag: "M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z",
  chart: "M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z",
  calendar: "M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5",
  doc: "M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z",
  cog: "M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.241-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z",
  logout: "M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15m3 0l3-3m0 0l-3-3m3 3H9",
  search: "M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z",
  bell: "M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0",
  sun: "M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z",
  chevDown: "M19.5 8.25l-7.5 7.5-7.5-7.5",
  chevLeft: "M15.75 19.5L8.25 12l7.5-7.5",
  dollar: "M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  userCircle: "M17.982 18.725A7.488 7.488 0 0012 15.75a7.488 7.488 0 00-5.982 2.975m11.963 0a9 9 0 10-11.963 0m11.963 0A8.966 8.966 0 0112 21a8.966 8.966 0 01-5.982-2.275M15 9.75a3 3 0 11-6 0 3 3 0 016 0z",
  bolt: "M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z",
  globe: "M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418",
  phone: "M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3",
  camera: "M6.827 6.175A2.31 2.31 0 015.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 00-1.134-.175 2.31 2.31 0 01-1.64-1.055l-.822-1.316a2.192 2.192 0 00-1.736-1.039 48.774 48.774 0 00-5.232 0 2.192 2.192 0 00-1.736 1.039l-.821 1.316z",
  headphones: "M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.756 3.63 8.25 4.51 8.25H6.75z",
};

/* ------------------------------------------------------------------ */
/*  Nav items                                                          */
/* ------------------------------------------------------------------ */
const NAV_MAIN = [
  { id: "dashboard", label: "Dashboard", icon: ico.grid },
  { id: "users", label: "Users", icon: ico.users },
  { id: "inbox", label: "Inbox", icon: ico.inbox },
  { id: "favorites", label: "Favorites", icon: ico.heart },
  { id: "orders", label: "Order Lists", icon: ico.list },
  { id: "products", label: "Products", icon: ico.cube },
];

const NAV_PAGES = [
  { id: "pricing", label: "Pricing", icon: ico.tag },
  { id: "calendar", label: "Calendar", icon: ico.calendar },
  { id: "analytics", label: "Analytics", icon: ico.chart },
  { id: "invoices", label: "Invoices", icon: ico.doc },
];

/* ------------------------------------------------------------------ */
/*  Mini bar chart for KPI cards                                       */
/* ------------------------------------------------------------------ */
function MiniBars({ data, color, light }: { data: number[]; color: string; light: string }) {
  const max = Math.max(...data);
  return (
    <svg width="80" height="50" className="shrink-0">
      {data.map((v, i) => {
        const h = (v / max) * 40;
        const isHighlight = i === data.length - 2 || i === data.length - 3;
        return (
          <rect key={i} x={i * 11} y={50 - h} width="7" height={h} rx="2" fill={isHighlight ? color : light} />
        );
      })}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  SVG Line/Area chart                                                */
/* ------------------------------------------------------------------ */
function LineAreaChart({ data, labels }: { data: number[]; labels: string[] }) {
  const max = Math.max(...data) * 1.15;
  const W = 100, H = 60;
  const pts = data.map((d, i) => [i / (data.length - 1) * W, H - (d / max) * H] as const);
  const line = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  const area = `${line} L${W},${H} L0,${H} Z`;
  const yTicks = [0, 25, 50, 75, 100];
  return (
    <div className="mt-3">
      <div className="flex">
        <div className="flex flex-col justify-between pr-2 shrink-0 h-[220px]">
          {yTicks.slice().reverse().map((t) => (
            <span key={t} className="text-[11px] text-slate-400 text-right w-8 leading-none">{t}%</span>
          ))}
        </div>
        <div className="flex-1 relative h-[220px]">
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
            <defs>
              <linearGradient id="adm-areaG" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.01" />
              </linearGradient>
            </defs>
            {yTicks.map((t) => {
              const y = H - (t / 100) * H;
              return <line key={t} x1="0" y1={y} x2={W} y2={y} stroke="#e2e8f0" strokeWidth="0.25" />;
            })}
            <path d={area} fill="url(#adm-areaG)" />
            <path d={line} fill="none" stroke="#3b82f6" strokeWidth="0.8" strokeLinecap="round" strokeLinejoin="round" />
            {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r="0.8" fill="#3b82f6" />)}
          </svg>
        </div>
      </div>
      <div className="flex justify-between pl-10 mt-2">
        {labels.map((l) => (
          <span key={l} className="text-[11px] text-slate-400">{l}</span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  SVG Donut chart                                                    */
/* ------------------------------------------------------------------ */
function DonutChart({ segments, total }: { segments: { label: string; value: number; pct: number; color: string }[]; total: string }) {
  const r = 60, cx = 80, cy = 80, sw = 20, circ = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="flex flex-col items-center">
      <svg width="160" height="160" viewBox="0 0 160 160">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="#f1f5f9" strokeWidth={sw} />
        {segments.map((s) => {
          const dash = (s.pct / 100) * circ;
          const o = offset;
          offset += dash;
          return (
            <circle key={s.label} cx={cx} cy={cy} r={r} fill="none" stroke={s.color} strokeWidth={sw} strokeDasharray={`${dash} ${circ - dash}`} strokeDashoffset={-o} strokeLinecap="round" transform={`rotate(-90 ${cx} ${cy})`} className="transition-all duration-500" />
          );
        })}
        <text x={cx} y={cy - 6} textAnchor="middle" className="text-lg font-bold" fill="#1e293b" fontSize="16">{total}</text>
        <text x={cx} y={cy + 10} textAnchor="middle" fill="#94a3b8" fontSize="9">Total revenue</text>
      </svg>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  SVG Grouped bar chart                                              */
/* ------------------------------------------------------------------ */
function GroupedBarChart({ groups }: { groups: { label: string; a: number; b: number }[] }) {
  const max = Math.max(...groups.flatMap(g => [g.a, g.b])) * 1.15;
  const W = 100, H = 55;
  const yTicks = [0, 10, 20, 30];
  const gw = W / groups.length;
  return (
    <div className="mt-3">
      <div className="flex">
        <div className="flex flex-col justify-between pr-2 shrink-0 h-[200px]">
          {yTicks.slice().reverse().map((t) => (
            <span key={t} className="text-[11px] text-slate-400 text-right w-8 leading-none">${t}k</span>
          ))}
        </div>
        <div className="flex-1 relative h-[200px]">
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
            {yTicks.map((t) => {
              const y = H - (t / 30) * H;
              return <line key={t} x1="0" y1={y} x2={W} y2={y} stroke="#e2e8f0" strokeWidth="0.2" />;
            })}
            {groups.map((g, i) => {
              const x = i * gw + gw * 0.2;
              const bw = gw * 0.25;
              const hA = (g.a / max) * H;
              const hB = (g.b / max) * H;
              return (
                <g key={i}>
                  <rect x={x} y={H - hA} width={bw} height={hA} rx="1" fill="#3b82f6" />
                  <rect x={x + bw + 1} y={H - hB} width={bw} height={hB} rx="1" fill="#93c5fd" />
                </g>
              );
            })}
          </svg>
        </div>
      </div>
      <div className="flex justify-between pl-10 mt-2">
        {groups.map((g) => (
          <span key={g.label} className="text-[11px] text-slate-400">{g.label}</span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Hardcoded data                                                     */
/* ------------------------------------------------------------------ */
const KPI = [
  { label: "Total Revenue", value: "$48.2K", change: "+12.5%", up: true, iconD: ico.dollar, bars: [20, 35, 28, 42, 55, 38, 60], color: "#3b82f6", light: "#bfdbfe" },
  { label: "Active Users", value: "2,847", change: "+8.2%", up: true, iconD: ico.users, bars: [30, 25, 40, 35, 50, 45, 55], color: "#10b981", light: "#a7f3d0" },
  { label: "New Signups", value: "1,840", change: "+2.4%", up: true, iconD: ico.userCircle, bars: [15, 25, 20, 35, 40, 30, 45], color: "#f59e0b", light: "#fde68a" },
  { label: "Bounce Rate", value: "24.8%", change: "-0.4%", up: false, iconD: ico.chart, bars: [40, 35, 42, 30, 38, 25, 32], color: "#06b6d4", light: "#a5f3fc" },
];

const SALES_DATA = [32, 38, 35, 85, 48, 42, 55, 50, 58, 62, 55, 68];
const SALES_LABELS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

const DONUT_SEG = [
  { label: "Direct", value: 19280, pct: 40, color: "#3b82f6" },
  { label: "Organic", value: 12050, pct: 25, color: "#10b981" },
  { label: "Referral", value: 9640, pct: 20, color: "#f59e0b" },
  { label: "Social", value: 7230, pct: 15, color: "#8b5cf6" },
];

const WEEKLY = [
  { label: "Mon", a: 8, b: 5 },
  { label: "Tue", a: 12, b: 7 },
  { label: "Wed", a: 15, b: 9 },
  { label: "Thu", a: 10, b: 6 },
  { label: "Fri", a: 22, b: 14 },
  { label: "Sat", a: 28, b: 18 },
  { label: "Sun", a: 18, b: 11 },
];

const TOP_PAGES = [
  { name: "/dashboard", sub: "Main overview", rev: "$12,400", pct: 82, bg: "bg-blue-50", text: "text-blue-500", bar: "bg-blue-400", iconD: ico.grid },
  { name: "/products", sub: "Product catalog", rev: "$8,720", pct: 68, bg: "bg-emerald-50", text: "text-emerald-500", bar: "bg-emerald-400", iconD: ico.cube },
  { name: "/checkout", sub: "Payment flow", rev: "$6,890", pct: 55, bg: "bg-amber-50", text: "text-amber-500", bar: "bg-amber-400", iconD: ico.tag },
  { name: "/blog", sub: "Content hub", rev: "$4,210", pct: 42, bg: "bg-violet-50", text: "text-violet-500", bar: "bg-violet-400", iconD: ico.doc },
  { name: "/pricing", sub: "Plans & billing", rev: "$3,580", pct: 35, bg: "bg-rose-50", text: "text-rose-500", bar: "bg-rose-400", iconD: ico.dollar },
];

const USERS_TABLE = [
  { name: "Sarah Chen", email: "sarah@company.com", initials: "SC", color: "bg-blue-500", role: "Admin", roleCls: "bg-blue-50 text-blue-600", plan: "Pro", planCls: "bg-blue-50 text-blue-600", status: "Active", statusCls: "bg-emerald-50 text-emerald-600", joined: "Jan 15, 2026" },
  { name: "Marcus Kim", email: "marcus@company.com", initials: "MK", color: "bg-violet-500", role: "Editor", roleCls: "bg-violet-50 text-violet-600", plan: "Team", planCls: "bg-emerald-50 text-emerald-600", status: "Active", statusCls: "bg-emerald-50 text-emerald-600", joined: "Mar 22, 2026" },
  { name: "Emily Davis", email: "emily@company.com", initials: "ED", color: "bg-amber-500", role: "Viewer", roleCls: "bg-slate-100 text-slate-600", plan: "Free", planCls: "bg-slate-100 text-slate-600", status: "Pending", statusCls: "bg-amber-50 text-amber-600", joined: "Jun 8, 2026" },
  { name: "James Wilson", email: "james@company.com", initials: "JW", color: "bg-emerald-500", role: "Editor", roleCls: "bg-violet-50 text-violet-600", plan: "Pro", planCls: "bg-blue-50 text-blue-600", status: "Active", statusCls: "bg-emerald-50 text-emerald-600", joined: "Aug 3, 2026" },
  { name: "Olivia Brown", email: "olivia@company.com", initials: "OB", color: "bg-rose-500", role: "Viewer", roleCls: "bg-slate-100 text-slate-600", plan: "Free", planCls: "bg-slate-100 text-slate-600", status: "Inactive", statusCls: "bg-red-50 text-red-600", joined: "Nov 19, 2026" },
];

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */
export function AdminDashboard({ appName = "Admin", className }: AdminDashboardProps) {
  const [sideOpen, setSideOpen] = useState(true);
  const [tab, setTab] = useState("dashboard");
  const [page, setPage] = useState(1);

  return (
    <div className={cn("flex h-screen bg-blue-50/40 font-sans text-slate-800", className)}>
      {/* ==================== Sidebar ==================== */}
      <aside className={cn("flex flex-col bg-white border-r border-slate-100 transition-all duration-200", sideOpen ? "w-60" : "w-[68px]")}>
        {/* Logo */}
        <div className="flex h-16 items-center gap-3 px-4">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600">
            <span className="text-sm font-bold text-white">{appName.charAt(0)}</span>
          </div>
          {sideOpen && <span className="truncate text-base font-bold text-slate-900">{appName}</span>}
        </div>

        {/* Main nav */}
        <nav className="flex-1 overflow-y-auto px-3 pt-2">
          {NAV_MAIN.map((n) => (
            <button key={n.id} onClick={() => setTab(n.id)} className={cn("flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] transition-all mb-0.5", tab === n.id ? "border-l-[3px] border-blue-500 bg-blue-50/60 font-medium text-blue-600" : "border-l-[3px] border-transparent text-slate-400 hover:text-slate-600 hover:bg-slate-50")}>
              <I d={n.icon} cls={cn("h-[18px] w-[18px]", tab === n.id ? "text-blue-500" : "text-slate-400")} />
              {sideOpen && <span className="truncate">{n.label}</span>}
            </button>
          ))}

          {/* Divider */}
          {sideOpen && <p className="mb-1 mt-4 px-3 text-[10px] font-semibold uppercase tracking-widest text-slate-300">Pages</p>}
          {!sideOpen && <div className="my-3 border-t border-slate-100" />}

          {NAV_PAGES.map((n) => (
            <button key={n.id} onClick={() => setTab(n.id)} className={cn("flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] transition-all mb-0.5", tab === n.id ? "border-l-[3px] border-blue-500 bg-blue-50/60 font-medium text-blue-600" : "border-l-[3px] border-transparent text-slate-400 hover:text-slate-600 hover:bg-slate-50")}>
              <I d={n.icon} cls={cn("h-[18px] w-[18px]", tab === n.id ? "text-blue-500" : "text-slate-400")} />
              {sideOpen && <span className="truncate">{n.label}</span>}
            </button>
          ))}
        </nav>

        {/* Bottom items */}
        <div className="border-t border-slate-100 px-3 py-2">
          {[{ id: "settings", label: "Settings", icon: ico.cog }, { id: "logout", label: "Logout", icon: ico.logout }].map((n) => (
            <button key={n.id} className="flex w-full items-center gap-3 rounded-lg border-l-[3px] border-transparent px-3 py-2.5 text-[13px] text-slate-400 transition-all hover:text-slate-600 hover:bg-slate-50 mb-0.5">
              <I d={n.icon} cls="h-[18px] w-[18px] text-slate-400" />
              {sideOpen && <span className="truncate">{n.label}</span>}
            </button>
          ))}
        </div>

        {/* User profile */}
        {sideOpen && (
          <div className="border-t border-slate-100 p-3">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-500 text-xs font-bold text-white">JD</div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-800">John Doe</p>
                <p className="truncate text-[11px] text-slate-400">Admin</p>
              </div>
            </div>
          </div>
        )}

        {/* Collapse */}
        <button onClick={() => setSideOpen(!sideOpen)} className="m-2 flex items-center justify-center rounded-lg border border-slate-100 py-2 text-slate-400 transition hover:bg-slate-50 hover:text-slate-600">
          <I d={ico.chevLeft} cls={cn("transition-transform", !sideOpen && "rotate-180")} />
        </button>
      </aside>

      {/* ==================== Main ==================== */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Header */}
        <header className="flex h-16 items-center justify-between border-b border-slate-100 bg-white px-6">
          <div className="relative">
            <I d={ico.search} cls="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <input placeholder="Search" className="w-56 rounded-full bg-slate-50 py-2 pl-10 pr-4 text-sm text-slate-600 outline-none transition focus:bg-white focus:ring-2 focus:ring-blue-100" />
          </div>
          <div className="flex items-center gap-4">
            {/* Bell */}
            <button className="relative rounded-full p-2 text-slate-400 transition hover:bg-slate-50">
              <I d={ico.bell} cls="h-5 w-5" />
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[9px] font-bold text-white">3</span>
            </button>
            {/* Theme toggle */}
            <button className="rounded-full p-2 text-slate-400 transition hover:bg-slate-50">
              <I d={ico.sun} cls="h-5 w-5" />
            </button>
            {/* User */}
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-500 text-xs font-bold text-white">JD</div>
              <div className="hidden sm:block">
                <p className="text-sm font-medium text-slate-800">John Doe</p>
                <p className="text-[11px] text-slate-400">Admin</p>
              </div>
              <I d={ico.chevDown} cls="h-4 w-4 text-slate-400" />
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {/* KPI Grid */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {KPI.map((k) => (
              <div key={k.label} className="flex items-center justify-between rounded-2xl bg-white p-5 shadow-sm">
                <div>
                  <div className="mb-1 flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-50">
                      <I d={k.iconD} cls="h-4 w-4 text-slate-400" />
                    </div>
                    <span className="text-sm text-slate-400">{k.label}</span>
                  </div>
                  <p className="text-2xl font-bold text-slate-900">{k.value}</p>
                  <p className="mt-1 text-xs">
                    <span className={k.up ? "text-emerald-500" : "text-red-500"}>{k.up ? "↑" : "↓"} {k.change}</span>
                    <span className="ml-1 text-slate-400">vs last month</span>
                  </p>
                </div>
                <MiniBars data={k.bars} color={k.color} light={k.light} />
              </div>
            ))}
          </div>

          {/* Charts row */}
          <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-5">
            {/* Sales Details */}
            <div className="rounded-2xl bg-white p-5 shadow-sm lg:col-span-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-slate-900">Sales Details</h3>
                <select className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-600 outline-none">
                  <option>October</option>
                  <option>November</option>
                  <option>December</option>
                </select>
              </div>
              <LineAreaChart data={SALES_DATA} labels={SALES_LABELS} />
            </div>

            {/* Revenue by Source */}
            <div className="rounded-2xl bg-white p-5 shadow-sm lg:col-span-2">
              <h3 className="mb-4 text-base font-semibold text-slate-900">Revenue by Source</h3>
              <DonutChart segments={DONUT_SEG} total="$48,200" />
              <div className="mt-5 space-y-3">
                {DONUT_SEG.map((s) => (
                  <div key={s.label}>
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                        <span className="text-slate-600">{s.label}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-medium text-slate-800">${(s.value / 1000).toFixed(1)}K</span>
                        <span className="text-slate-400">{s.pct}%</span>
                      </div>
                    </div>
                    <div className="mt-1.5 h-1 w-full rounded-full bg-slate-100">
                      <div className="h-1 rounded-full transition-all duration-500" style={{ width: `${s.pct}%`, backgroundColor: s.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Weekly + Top pages row */}
          <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
            {/* Weekly Activity */}
            <div className="rounded-2xl bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">Weekly Activity</h3>
                  <div className="mt-1 flex items-center gap-4 text-xs text-slate-400">
                    <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-blue-500" /> Revenue</span>
                    <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-blue-300" /> Users</span>
                  </div>
                </div>
                <select className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm text-slate-600 outline-none">
                  <option>This week</option>
                  <option>Last week</option>
                </select>
              </div>
              <GroupedBarChart groups={WEEKLY} />
            </div>

            {/* Top Pages */}
            <div className="rounded-2xl bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-semibold text-slate-900">Top Pages</h3>
                <button className="text-sm font-medium text-blue-500 hover:text-blue-600">View all</button>
              </div>
              <div className="mt-4 space-y-4">
                {TOP_PAGES.map((p) => (
                  <div key={p.name}>
                    <div className="flex items-center gap-3">
                      <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-lg", p.bg)}>
                        <I d={p.iconD} cls={cn("h-5 w-5", p.text)} />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-slate-800">{p.name}</p>
                        <p className="text-xs text-slate-400">{p.sub}</p>
                      </div>
                      <span className="text-sm font-semibold text-slate-800">{p.rev}</span>
                    </div>
                    <div className="ml-[52px] mt-1.5 h-1 w-full rounded-full bg-slate-100">
                      <div className={cn("h-1 rounded-full transition-all duration-500", p.bar)} style={{ width: `${p.pct}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Users table */}
          <div className="mt-5 rounded-2xl bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">Recent Users</h3>
              <button className="text-sm font-medium text-blue-500 hover:text-blue-600">View all</button>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs uppercase tracking-wide text-slate-400">
                    <th className="pb-3 pr-4 font-medium">User</th>
                    <th className="pb-3 pr-4 font-medium">Role</th>
                    <th className="pb-3 pr-4 font-medium">Plan</th>
                    <th className="pb-3 pr-4 font-medium">Status</th>
                    <th className="pb-3 font-medium">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {USERS_TABLE.map((u) => (
                    <tr key={u.email} className="border-b border-slate-50 last:border-0">
                      <td className="py-3.5 pr-4">
                        <div className="flex items-center gap-3">
                          <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white", u.color)}>{u.initials}</div>
                          <div>
                            <p className="font-medium text-slate-800">{u.name}</p>
                            <p className="text-xs text-slate-400">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 pr-4"><span className={cn("rounded-full px-2.5 py-1 text-xs font-medium", u.roleCls)}>{u.role}</span></td>
                      <td className="py-3.5 pr-4"><span className={cn("rounded-full px-2.5 py-1 text-xs font-medium", u.planCls)}>{u.plan}</span></td>
                      <td className="py-3.5 pr-4"><span className={cn("rounded-full px-2.5 py-1 text-xs font-medium", u.statusCls)}>{u.status}</span></td>
                      <td className="py-3.5 text-slate-500">{u.joined}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 flex items-center justify-between text-sm text-slate-400">
              <span>Showing 5 of 48 users</span>
              <div className="flex items-center gap-1">
                <button className="rounded-lg px-2.5 py-1 transition hover:bg-slate-50">&lt;</button>
                {[1, 2, 3].map((p) => (
                  <button key={p} onClick={() => setPage(p)} className={cn("rounded-lg px-2.5 py-1 transition", page === p ? "bg-blue-500 text-white" : "hover:bg-slate-50")}>{p}</button>
                ))}
                <span className="px-1">…</span>
                <button onClick={() => setPage(10)} className={cn("rounded-lg px-2.5 py-1 transition", page === 10 ? "bg-blue-500 text-white" : "hover:bg-slate-50")}>10</button>
                <button className="rounded-lg px-2.5 py-1 transition hover:bg-slate-50">&gt;</button>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
