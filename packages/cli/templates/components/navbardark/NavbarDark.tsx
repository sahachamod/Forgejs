import { useState, useEffect } from "react";
import { cn } from "@/lib/cn";

export interface NavbarDarkProps {
  appName?: string;
  logoUrl?: string;
  links?: { label: string; href: string; children?: { label: string; href: string; desc?: string; icon?: string }[] }[];
  className?: string;
}

const defaultLinks: NavbarDarkProps["links"] = [
  { label: "Home", href: "/" },
  {
    label: "Products",
    href: "#",
    children: [
      { label: "Analytics", href: "#analytics", desc: "Track metrics in real time", icon: "M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" },
      { label: "Automation", href: "#automation", desc: "Workflows that run themselves", icon: "M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" },
      { label: "Integrations", href: "#integrations", desc: "Connect your existing tools", icon: "M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m9.86-2.07a4.5 4.5 0 00-6.364-6.364L4.5 8.252m.282 3.498l4.5-4.5" },
      { label: "API", href: "#api", desc: "Build on our platform", icon: "M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5" },
    ],
  },
  { label: "Pricing", href: "#pricing" },
  { label: "Docs", href: "/docs" },
  { label: "Blog", href: "#blog" },
];

/* ------------------------------------------------------------------ */
/*  Mega dropdown for desktop                                          */
/* ------------------------------------------------------------------ */
function MegaMenu({
  items,
  open,
  onClose,
}: {
  items: { label: string; href: string; desc?: string; icon?: string }[];
  open: boolean;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const h = () => onClose();
    document.addEventListener("click", h);
    return () => document.removeEventListener("click", h);
  }, [open, onClose]);

  return (
    <div
      className={cn(
        "absolute left-1/2 top-full z-50 w-80 -translate-x-1/2 pt-3 transition-all duration-200",
        open ? "pointer-events-auto translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0"
      )}
    >
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-slate-800 shadow-2xl shadow-black/40">
        <div className="p-2">
          {items.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="flex items-start gap-3 rounded-xl px-3 py-3 transition hover:bg-white/5"
            >
              {item.icon && (
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/5 ring-1 ring-white/10">
                  <svg className="h-4 w-4 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d={item.icon} />
                  </svg>
                </div>
              )}
              <div className="min-w-0">
                <span className="text-sm font-medium text-white">{item.label}</span>
                {item.desc && <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{item.desc}</p>}
              </div>
            </a>
          ))}
        </div>
        <div className="border-t border-white/5 bg-white/[0.02] px-4 py-3">
          <a href="#all-products" className="flex items-center gap-1.5 text-xs font-medium text-indigo-400 transition hover:text-indigo-300">
            View all products
            <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </a>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Mobile nav link (with accordion for children)                     */
/* ------------------------------------------------------------------ */
function MobileLink({
  link,
  onNavigate,
}: {
  link: NonNullable<NavbarDarkProps["links"]>[number];
  onNavigate: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  if (!link.children) {
    return (
      <a
        href={link.href}
        onClick={onNavigate}
        className="flex items-center rounded-xl px-4 py-3 text-[15px] font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
      >
        {link.label}
      </a>
    );
  }
  return (
    <div>
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex w-full items-center justify-between rounded-xl px-4 py-3 text-[15px] font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
      >
        {link.label}
        <svg
          className={cn("h-4 w-4 transition-transform duration-200", expanded && "rotate-180")}
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"
        >
          <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <div className={cn("overflow-hidden transition-all duration-200", expanded ? "max-h-96 opacity-100" : "max-h-0 opacity-0")}>
        <div className="ml-4 space-y-0.5 border-l border-white/10 pl-3 pb-2">
          {link.children.map((child) => (
            <a
              key={child.label}
              href={child.href}
              onClick={onNavigate}
              className="flex items-start gap-3 rounded-lg px-3 py-2.5 transition hover:bg-white/5"
            >
              {child.icon && (
                <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-white/5">
                  <svg className="h-3.5 w-3.5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d={child.icon} />
                  </svg>
                </div>
              )}
              <div>
                <span className="text-sm font-medium text-white">{child.label}</span>
                {child.desc && <p className="mt-0.5 text-xs text-slate-500">{child.desc}</p>}
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main navbar                                                       */
/* ------------------------------------------------------------------ */
export function NavbarDark({
  appName = "YourApp",
  logoUrl,
  links = defaultLinks,
  className,
}: NavbarDarkProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownIdx, setDropdownIdx] = useState<number | null>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", h, { passive: true });
    h();
    return () => window.removeEventListener("scroll", h);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  return (
    <nav
      className={cn(
        "sticky top-0 z-50 border-b transition-all duration-300",
        scrolled
          ? "border-white/10 bg-slate-900/95 shadow-lg shadow-black/10 backdrop-blur-xl"
          : "border-transparent bg-slate-900",
        className
      )}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
        {/* ---- Logo ---- */}
        <a href="/" className="flex items-center gap-2.5">
          {logoUrl ? (
            <img src={logoUrl} alt={appName} className="h-8 w-8 rounded-lg object-contain" />
          ) : (
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 shadow-md shadow-indigo-500/20">
              <span className="text-sm font-bold text-white">{appName.charAt(0)}</span>
            </div>
          )}
          <span className="text-[15px] font-bold tracking-tight text-white">{appName}</span>
        </a>

        {/* ---- Desktop links ---- */}
        <div className="hidden items-center gap-1 md:flex">
          {links?.map((link, i) => (
            <div key={link.label} className="relative">
              {link.children ? (
                <>
                  <button
                    onClick={(e) => { e.stopPropagation(); setDropdownIdx(dropdownIdx === i ? null : i); }}
                    className={cn(
                      "flex items-center gap-1 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                      dropdownIdx === i ? "bg-white/10 text-white" : "text-slate-400 hover:text-white"
                    )}
                  >
                    {link.label}
                    <svg className={cn("h-3 w-3 transition-transform duration-200", dropdownIdx === i && "rotate-180")} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                  <MegaMenu items={link.children} open={dropdownIdx === i} onClose={() => setDropdownIdx(null)} />
                </>
              ) : (
                <a href={link.href} className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-400 transition-colors hover:text-white">
                  {link.label}
                </a>
              )}
            </div>
          ))}
        </div>

        {/* ---- Desktop actions ---- */}
        <div className="hidden items-center gap-3 md:flex">
          <a href="/signin" className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-400 transition-colors hover:text-white">
            Sign in
          </a>
          <a href="/signup" className="rounded-lg bg-gradient-to-r from-indigo-500 to-violet-600 px-5 py-2 text-sm font-semibold text-white shadow-md shadow-indigo-500/20 transition-all hover:shadow-lg hover:shadow-indigo-500/30 active:scale-[0.97]">
            Get Started
          </a>
        </div>

        {/* ---- Mobile toggle ---- */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="relative flex h-10 w-10 items-center justify-center rounded-xl transition hover:bg-white/10 md:hidden"
          aria-label="Toggle menu"
        >
          <span className={cn("absolute h-[2px] w-5 rounded-full bg-white transition-all duration-300", mobileOpen ? "translate-y-0 rotate-45" : "-translate-y-[6px]")} />
          <span className={cn("absolute h-[2px] w-5 rounded-full bg-white transition-all duration-300", mobileOpen ? "opacity-0" : "opacity-100")} />
          <span className={cn("absolute h-[2px] w-5 rounded-full bg-white transition-all duration-300", mobileOpen ? "translate-y-0 -rotate-45" : "translate-y-[6px]")} />
        </button>
      </div>

      {/* ---- Mobile menu ---- */}
      <div
        className={cn(
          "fixed inset-x-0 top-[61px] bottom-0 z-40 bg-slate-900/[0.98] backdrop-blur-xl transition-all duration-300 md:hidden",
          mobileOpen ? "pointer-events-auto translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0"
        )}
      >
        <div className="flex h-full flex-col overflow-y-auto px-5 py-5">
          <div className="flex-1 space-y-1">
            {links?.map((link) => (
              <MobileLink key={link.label} link={link} onNavigate={() => setMobileOpen(false)} />
            ))}
          </div>

          <div className="space-y-3 border-t border-white/10 pt-5">
            <a href="/signin" className="block rounded-xl px-4 py-3 text-center text-[15px] font-medium text-slate-300 transition hover:bg-white/5 hover:text-white">
              Sign in
            </a>
            <a href="/signup" className="block rounded-xl bg-gradient-to-r from-indigo-500 to-violet-600 px-4 py-3.5 text-center text-[15px] font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:shadow-xl hover:shadow-indigo-500/30 active:scale-[0.98]">
              Get Started
            </a>
          </div>
        </div>
      </div>
    </nav>
  );
}
