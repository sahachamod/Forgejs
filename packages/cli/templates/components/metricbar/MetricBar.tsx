import { cn } from "@/lib/cn";

export interface MetricBarProps {
  label: string;
  value: number;
  max?: number;
  color?: string;
  showValue?: boolean;
  className?: string;
}

export function MetricBar({ label, value, max = 100, color = "bg-slate-700", showValue = true, className }: MetricBarProps) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <div className={cn("space-y-1", className)}>
      <div className="flex items-center justify-between text-sm">
        <span className="text-slate-700">{label}</span>
        {showValue && <span className="font-medium tabular-nums text-slate-900">{value}</span>}
      </div>
      <div className="h-2 rounded-full bg-slate-100">
        <div className={cn("h-full rounded-full transition-all", color)} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
