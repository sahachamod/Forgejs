import { cn } from "@/lib/cn";

export interface BarChartDatum {
  label: string;
  value: number;
}

export interface BarChartProps {
  data: BarChartDatum[];
  color?: string;
  height?: number;
  className?: string;
}

export function BarChart({ data, color = "#3b82f6", height = 200, className }: BarChartProps) {
  const max = Math.max(1, ...data.map((d) => d.value));

  return (
    <div className={cn("w-full", className)}>
      <div className="flex items-end gap-2" style={{ height }}>
        {data.map((d) => (
          <div key={d.label} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
            <span className="text-xs font-medium text-slate-600">{d.value}</span>
            <div
              className="w-full rounded-t-md transition-[height]"
              style={{ height: `${Math.max(2, (d.value / max) * 100)}%`, backgroundColor: color }}
            />
            <span className="mt-1 w-full truncate text-center text-xs text-slate-500" title={d.label}>
              {d.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
