import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "info" | "tip" | "warning" | "danger";

export interface CalloutProps {
  variant?: Variant;
  title?: string;
  children: ReactNode;
  className?: string;
}

const styles: Record<Variant, { border: string; bg: string; icon: string }> = {
  info: { border: "border-blue-300", bg: "bg-blue-50", icon: "ℹ" },
  tip: { border: "border-green-300", bg: "bg-green-50", icon: "💡" },
  warning: { border: "border-amber-300", bg: "bg-amber-50", icon: "⚠" },
  danger: { border: "border-red-300", bg: "bg-red-50", icon: "⛔" },
};

export function Callout({ variant = "info", title, children, className }: CalloutProps) {
  const s = styles[variant];
  return (
    <div className={cn("flex gap-3 rounded-lg border-l-4 px-4 py-3", s.border, s.bg, className)}>
      <span className="mt-0.5 shrink-0 text-base">{s.icon}</span>
      <div className="min-w-0">
        {title && <p className="font-semibold text-slate-900">{title}</p>}
        <div className="text-sm text-slate-700">{children}</div>
      </div>
    </div>
  );
}
