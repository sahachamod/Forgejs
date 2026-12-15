import { cn } from "@/lib/cn";

export interface MultiLineChartSeries {
  name: string;
  color?: string;
  values: number[];
}

export interface MultiLineChartProps {
  labels: string[];
  series: MultiLineChartSeries[];
  height?: number;
  className?: string;
}

const DEFAULT_COLORS = ["#3b82f6", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"];

export function MultiLineChart({ labels, series, height = 160, className }: MultiLineChartProps) {
  const width = 100;
  const all = series.flatMap((s) => s.values);
  const max = Math.max(...all, 0);
  const min = Math.min(...all, 0);
  const range = max - min || 1;
  const step = labels.length > 1 ? width / (labels.length - 1) : 0;

  return (
    <div className={cn("w-full", className)}>
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="w-full" style={{ height }}>
        {series.map((s, i) => {
          const points = s.values
            .map((v, j) => `${j * step},${height - ((v - min) / range) * height}`)
            .join(" ");
          return (
            <polyline
              key={s.name}
              points={points}
              fill="none"
              stroke={s.color ?? DEFAULT_COLORS[i % DEFAULT_COLORS.length]}
              strokeWidth="2"
              vectorEffect="non-scaling-stroke"
            />
          );
        })}
      </svg>
      <div className="mt-2 flex justify-between text-xs text-slate-500">
        {labels.map((l) => (
          <span key={l} className="truncate">
            {l}
          </span>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-3 text-sm">
        {series.map((s, i) => (
          <span key={s.name} className="flex items-center gap-1.5">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: s.color ?? DEFAULT_COLORS[i % DEFAULT_COLORS.length] }}
            />
            <span className="text-slate-600">{s.name}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
