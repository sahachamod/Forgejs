import { useState } from "react";
import { cn } from "@/lib/cn";

export interface SidebarItem {
  label: string;
  icon?: string;
  href?: string;
  badge?: string;
  children?: { label: string; href?: string }[];
}

export interface DashboardSidebarProps {
  appName?: string;
  items?: SidebarItem[];
  className?: string;
}

const defaultItems: SidebarItem[] = [
  { label: "Dashboard", icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6", href: "/" },
  { label: "Analytics", icon: "M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z", href: "/analytics" },
  {
    label: "Users",
    icon: "M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z",
    badge: "128",
    children: [
      { label: "All Users", href: "/users" },
      { label: "Roles", href: "/users/roles" },
      { label: "Permissions", href: "/users/permissions" },
    ],
  },
  {
    label: "Content",
    icon: "M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z",
    children: [
      { label: "Posts", href: "/content/posts" },
      { label: "Pages", href: "/content/pages" },
      { label: "Media", href: "/content/media" },
    ],
  },
  { label: "Messages", icon: "M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z", badge: "3", href: "/messages" },
  { label: "Settings", icon: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z", href: "/settings" },
];

export function DashboardSidebar({
  appName = "YourApp",
  items = defaultItems,
  className,
}: DashboardSidebarProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [expanded, setExpanded] = useState<string[]>([]);
  const [active, setActive] = useState("Dashboard");

  const toggle = (label: string) => {
    setExpanded((prev) => prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label]);
  };

  return (
    <aside className={cn("flex h-screen flex-col border-r border-slate-200 bg-white transition-all duration-200", collapsed ? "w-16" : "w-60", className)}>
      {/* Logo */}
      <div className="flex h-14 items-center gap-2 border-b border-slate-100 px-4">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-900">
          <span className="text-sm font-bold text-white">{appName.charAt(0)}</span>
        </div>
        {!collapsed && <span className="font-bold text-slate-900 truncate">{appName}</span>}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto p-2">
        <div className="space-y-0.5">
          {items.map((item) => {
            const isExpanded = expanded.includes(item.label);
            const isActive = active === item.label;
            const hasChildren = item.children && item.children.length > 0;

            return (
              <div key={item.label}>
                <button
                  onClick={() => { setActive(item.label); if (hasChildren) toggle(item.label); }}
                  className={cn("flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition", isActive ? "bg-slate-100 font-medium text-slate-900" : "text-slate-500 hover:bg-slate-50 hover:text-slate-700")}
                >
                  {item.icon && <svg className="h-4.5 w-4.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d={item.icon} /></svg>}
                  {!collapsed && (
                    <>
                      <span className="flex-1 truncate text-left">{item.label}</span>
                      {item.badge && <span className="rounded-full bg-slate-900 px-1.5 py-0.5 text-[10px] font-bold text-white">{item.badge}</span>}
                      {hasChildren && (
                        <svg className={cn("h-3 w-3 shrink-0 transition", isExpanded && "rotate-90")} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" /></svg>
                      )}
                    </>
                  )}
                </button>
                {!collapsed && hasChildren && isExpanded && (
                  <div className="ml-7 mt-0.5 space-y-0.5 border-l border-slate-100 pl-3">
                    {item.children!.map((child) => (
                      <a key={child.label} href={child.href} className="block rounded-lg px-3 py-1.5 text-xs text-slate-500 transition hover:bg-slate-50 hover:text-slate-700">{child.label}</a>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </nav>

      {/* User + collapse */}
      <div className="border-t border-slate-100 p-2">
        {!collapsed && (
          <div className="mb-2 flex items-center gap-3 rounded-lg px-3 py-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-600">JD</div>
            <div className="min-w-0">
              <div className="truncate text-sm font-medium text-slate-900">John Doe</div>
              <div className="truncate text-[10px] text-slate-400">john@example.com</div>
            </div>
          </div>
        )}
        <button onClick={() => setCollapsed(!collapsed)} className="flex w-full items-center justify-center rounded-lg border border-slate-200 py-1.5 text-slate-400 transition hover:text-slate-600">
          <svg className={cn("h-4 w-4 transition", collapsed && "rotate-180")} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5"><path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      </div>
    </aside>
  );
}
