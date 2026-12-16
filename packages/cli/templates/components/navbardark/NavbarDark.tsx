import { useState } from "react";
import { cn } from "@/lib/cn";

export interface NavbarDarkProps {
  appName?: string;
  links?: { label: string; href: string }[];
  className?: string;
}

const defaultLinks = [
  { label: "Home", href: "/" },
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "Docs", href: "/docs" },
  { label: "Contact", href: "#contact" },
];

export function NavbarDark({
  appName = "YourApp",
  links = defaultLinks,
  className,
}: NavbarDarkProps) {
  const [open, setOpen] = useState(false);

  return (
    <nav className={cn("bg-slate-900", className)}>
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
        {/* Logo */}
        <a href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10">
            <span className="text-sm font-bold text-white">{appName.charAt(0)}</span>
          </div>
          <span className="font-bold text-white">{appName}</span>
        </a>

        {/* Desktop links */}
        <div className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <a key={l.label} href={l.href} className="rounded-lg px-3 py-1.5 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white">{l.label}</a>
          ))}
        </div>

        {/* Desktop actions */}
        <div className="hidden items-center gap-3 md:flex">
          <a href="/signin" className="text-sm font-medium text-slate-300 transition hover:text-white">Sign in</a>
          <a href="/signup" className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-slate-900 transition hover:bg-slate-100">Get Started</a>
        </div>

        {/* Mobile toggle */}
        <button onClick={() => setOpen(!open)} className="md:hidden text-slate-300 hover:text-white">
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            {open ? <path d="M6 18L18 6M6 6l12 12" /> : <path d="M4 6h16M4 12h16M4 18h16" />}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-white/10 px-6 py-4 md:hidden">
          <div className="space-y-1">
            {links.map((l) => (
              <a key={l.label} href={l.href} className="block rounded-lg px-3 py-2 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white">{l.label}</a>
            ))}
          </div>
          <div className="mt-4 flex flex-col gap-2 border-t border-white/10 pt-4">
            <a href="/signin" className="rounded-lg px-3 py-2 text-center text-sm font-medium text-slate-300 transition hover:text-white">Sign in</a>
            <a href="/signup" className="rounded-lg bg-white px-3 py-2 text-center text-sm font-medium text-slate-900 transition hover:bg-slate-100">Get Started</a>
          </div>
        </div>
      )}
    </nav>
  );
}
