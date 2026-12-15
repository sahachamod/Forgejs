import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface FooterLink {
  label: string;
  href: string;
}

export interface FooterProps {
  brand: ReactNode;
  links?: FooterLink[];
  note?: ReactNode;
  className?: string;
}

export function Footer({ brand, links = [], note, className }: FooterProps) {
  return (
    <footer className={cn("border-t border-slate-200 bg-white", className)}>
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-sm font-semibold text-slate-900">{brand}</div>
        <nav className="flex flex-wrap gap-4">
          {links.map((link) => (
            <a key={link.href} href={link.href} className="text-sm text-slate-500 hover:text-slate-900">
              {link.label}
            </a>
          ))}
        </nav>
        {note && <div className="text-xs text-slate-400">{note}</div>}
      </div>
    </footer>
  );
}
