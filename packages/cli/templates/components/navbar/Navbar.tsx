import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface NavLink {
  label: string;
  href: string;
  active?: boolean;
}

export interface NavbarProps {
  brand: ReactNode;
  links?: NavLink[];
  right?: ReactNode;
  className?: string;
}

export function Navbar({ brand, links = [], right, className }: NavbarProps) {
  const [open, setOpen] = useState(false);

  return (
    <header className={cn("border-b border-slate-200 bg-white", className)}>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="text-lg font-semibold text-slate-900">{brand}</div>

        <nav className="hidden items-center gap-6 md:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm font-medium transition-colors",
                link.active ? "text-slate-900" : "text-slate-500 hover:text-slate-900"
              )}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex">{right}</div>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={open}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 md:hidden"
          >
            {open ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-slate-200 px-4 py-3 md:hidden">
          <nav className="flex flex-col gap-1">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-md px-2 py-2 text-sm font-medium",
                  link.active ? "bg-slate-100 text-slate-900" : "text-slate-600 hover:bg-slate-100"
                )}
              >
                {link.label}
              </a>
            ))}
          </nav>
          {right && <div className="mt-3 flex items-center gap-3">{right}</div>}
        </div>
      )}
    </header>
  );
}
