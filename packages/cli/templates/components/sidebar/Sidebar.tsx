import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface SidebarItem {
  label: string;
  href: string;
  icon?: ReactNode;
  active?: boolean;
}

export interface SidebarSection {
  title?: string;
  items: SidebarItem[];
}

export interface SidebarProps {
  sections: SidebarSection[];
  header?: ReactNode;
  className?: string;
  /** Mobile drawer state. Omit both to render as a normal static sidebar only. */
  open?: boolean;
  onClose?: () => void;
}

export function Sidebar({ sections, header, className, open = false, onClose }: SidebarProps) {
  const content = (
    <>
      {header && <div className="border-b border-slate-200 px-4 py-4">{header}</div>}

      <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-4">
        {sections.map((section, i) => (
          <div key={section.title ?? i}>
            {section.title && (
              <p className="px-2 pb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                {section.title}
              </p>
            )}
            <div className="space-y-1">
              {section.items.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium transition-colors",
                    item.active
                      ? "bg-slate-900 text-white"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  )}
                >
                  {item.icon}
                  {item.label}
                </a>
              ))}
            </div>
          </div>
        ))}
      </nav>
    </>
  );

  return (
    <>
      {/* Mobile overlay, only present while the drawer is open */}
      {open && <div className="fixed inset-0 z-30 bg-slate-900/50 md:hidden" onClick={onClose} aria-hidden="true" />}

      <aside
        className={cn(
          "flex h-full w-64 flex-col border-r border-slate-200 bg-white",
          "fixed inset-y-0 left-0 z-40 transition-transform duration-200 ease-in-out md:static md:z-auto md:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
          className
        )}
      >
        {content}
      </aside>
    </>
  );
}
