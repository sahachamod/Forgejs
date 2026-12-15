import { cn } from "@/lib/cn";

export interface HorizontalBarChartDatum {
  label: string;
  value: number;
  color?: string;
}

export interface HorizontalBarChartProps {
  data: HorizontalBarChartDatum[];
  color?: string;
  barHeight?: number;
  className?: string;
}

export function HorizontalBarChart({ data, color = "#3b82f6", barHeight = 10, className }: HorizontalBarChartProps) {
  const max = Math.max(1, ...data.map((d) => d.value));

  return (
    <div className={cn("w-full space-y-3", className)}>
      {data.map((d) => (
        <div key={d.label}>
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="font-medium text-slate-600">{d.label}</span>
            <span className="text-slate-500">{d.value}</span>
          </div>
          <div className="w-full overflow-hidden rounded-full bg-slate-100" style={{ height: barHeight }}>
            <div
              className="h-full rounded-full transition-[width]"
              style={{ width: `${Math.max(2, (d.value / max) * 100)}%`, backgroundColor: d.color ?? color }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
