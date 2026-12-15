import { cn } from "@/lib/cn";

export interface AreaChartSeries {
  name: string;
  color?: string;
  values: number[];
}

export interface AreaChartProps {
  labels: string[];
  series: AreaChartSeries[];
  height?: number;
  className?: string;
}

const DEFAULT_COLORS = ["#3b82f6", "#22c55e", "#f59e0b", "#ef4444"];

/** Stacked area chart - each series is drawn on top of the running total of the ones before it. */
export function AreaChart({ labels, series, height = 180, className }: AreaChartProps) {
  const width = 100;
  const totals = labels.map((_, i) => series.reduce((sum, s) => sum + (s.values[i] ?? 0), 0));
  const max = Math.max(1, ...totals);
  const step = labels.length > 1 ? width / (labels.length - 1) : 0;

  const running = new Array(labels.length).fill(0);

  return (
    <div className={cn("w-full", className)}>
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="w-full" style={{ height }}>
        {series.map((s, i) => {
          const topPoints = s.values.map((v, j) => {
            running[j] += v;
            return { x: j * step, y: height - (running[j] / max) * height };
          });
          const bottomPoints = s.values
            .map((v, j) => ({ x: j * step, y: height - ((running[j] - v) / max) * height }))
            .reverse();
          const polygon = [...topPoints, ...bottomPoints].map((p) => `${p.x},${p.y}`).join(" ");
          return (
            <polygon
              key={s.name}
              points={polygon}
              fill={s.color ?? DEFAULT_COLORS[i % DEFAULT_COLORS.length]}
              fillOpacity="0.75"
              stroke={s.color ?? DEFAULT_COLORS[i % DEFAULT_COLORS.length]}
              strokeWidth="1"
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
