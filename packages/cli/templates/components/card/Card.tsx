import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  title?: ReactNode;
  footer?: ReactNode;
}

export function Card({ title, footer, className, children, ...props }: CardProps) {
  return (
    <div className={cn("rounded-xl border border-slate-200 bg-white shadow-sm", className)} {...props}>
      {title && <div className="border-b border-slate-100 px-5 py-4 font-semibold text-slate-900">{title}</div>}
      <div className="px-5 py-4 text-sm text-slate-600">{children}</div>
      {footer && <div className="border-t border-slate-100 px-5 py-3">{footer}</div>}
    </div>
  );
}
