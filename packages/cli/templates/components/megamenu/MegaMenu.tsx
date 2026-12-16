import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface MegaMenuSection {
  title: string;
  items: { label: string; href: string; description?: string }[];
}

export interface MegaMenuProps {
  trigger: ReactNode;
  sections: MegaMenuSection[];
  className?: string;
}

export function MegaMenu({ trigger, sections, className }: MegaMenuProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      {trigger}
      {open && (
        <div className={cn("absolute left-0 top-full z-40 mt-1 grid gap-6 rounded-xl border border-slate-200 bg-white p-6 shadow-xl", `grid-cols-${Math.min(sections.length, 4)}`, className)} style={{ minWidth: "32rem" }}>
          {sections.map((section) => (
            <div key={section.title}>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">{section.title}</p>
              <ul className="space-y-1">
                {section.items.map((item) => (
                  <li key={item.label}>
                    <a href={item.href} className="block rounded-md px-2 py-1.5 text-sm text-slate-700 hover:bg-slate-50">
                      <span className="font-medium">{item.label}</span>
                      {item.description && <p className="text-xs text-slate-400">{item.description}</p>}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
