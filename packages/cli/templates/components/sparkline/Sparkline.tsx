import { cn } from "@/lib/cn";

export interface SparklineProps {
  values: number[];
  color?: string;
  width?: number;
  height?: number;
  className?: string;
}

/** A tiny, axis-free trend line - drop it inline next to a StatCard's value. */
export function Sparkline({ values, color = "#3b82f6", width = 100, height = 32, className }: SparklineProps) {
  const max = Math.max(...values, 0);
  const min = Math.min(...values, 0);
  const range = max - min || 1;
  const step = values.length > 1 ? width / (values.length - 1) : 0;

  const points = values.map((v, i) => `${i * step},${height - ((v - min) / range) * height}`).join(" ");
  const last = values[values.length - 1] ?? 0;
  const lastY = height - ((last - min) / range) * height;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      width={width}
      height={height}
      className={cn("overflow-visible", className)}
    >
      <polyline points={points} fill="none" stroke={color} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      <circle cx={width} cy={lastY} r="2" fill={color} />
    </svg>
  );
}
