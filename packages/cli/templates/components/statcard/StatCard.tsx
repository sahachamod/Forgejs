import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface StatCardProps {
  label: string;
  value: ReactNode;
  delta?: string;
  trend?: "up" | "down" | "neutral";
  icon?: ReactNode;
  className?: string;
}

const trendClasses: Record<NonNullable<StatCardProps["trend"]>, string> = {
  up: "text-green-600",
  down: "text-red-600",
  neutral: "text-slate-500",
};

export function StatCard({ label, value, delta, trend = "neutral", icon, className }: StatCardProps) {
  return (
    <div className={cn("rounded-xl border border-slate-200 bg-white p-5 shadow-sm", className)}>
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{label}</p>
        {icon && <div className="text-slate-400">{icon}</div>}
      </div>
      <p className="mt-2 text-2xl font-semibold text-slate-900">{value}</p>
      {delta && <p className={cn("mt-1 text-sm font-medium", trendClasses[trend])}>{delta}</p>}
    </div>
  );
}
