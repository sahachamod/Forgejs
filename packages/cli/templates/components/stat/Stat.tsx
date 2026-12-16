import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface StatProps {
  label: string;
  value: ReactNode;
  helpText?: string;
  icon?: ReactNode;
  className?: string;
}

export function Stat({ label, value, helpText, icon, className }: StatProps) {
  return (
    <div className={cn("flex items-start gap-3", className)}>
      {icon && <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">{icon}</div>}
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-slate-500">{label}</p>
        <p className="text-2xl font-bold text-slate-900">{value}</p>
        {helpText && <p className="mt-0.5 text-xs text-slate-400">{helpText}</p>}
      </div>
    </div>
  );
}
