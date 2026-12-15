import { cn } from "@/lib/cn";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

export function Breadcrumb({ items, className }: BreadcrumbProps) {
  return (
    <nav className={cn("flex flex-wrap items-center text-sm text-slate-500", className)} aria-label="Breadcrumb">
      {items.map((item, i) => {
        const isLast = i === items.length - 1;
        return (
          <span key={`${item.label}-${i}`} className="flex items-center">
            {item.href && !isLast ? (
              <a href={item.href} className="hover:text-slate-900">
                {item.label}
              </a>
            ) : (
              <span className={isLast ? "font-medium text-slate-900" : undefined}>{item.label}</span>
            )}
            {!isLast && <span className="mx-2 text-slate-300">/</span>}
          </span>
        );
      })}
    </nav>
  );
}
