import { cn } from "@/lib/cn";

export interface LineChartDatum {
  label: string;
  value: number;
}

export interface LineChartProps {
  data: LineChartDatum[];
  color?: string;
  height?: number;
  showArea?: boolean;
  className?: string;
}

export function LineChart({ data, color = "#3b82f6", height = 160, showArea = true, className }: LineChartProps) {
  const width = 100;
  const values = data.map((d) => d.value);
  const max = Math.max(...values, 0);
  const min = Math.min(...values, 0);
  const range = max - min || 1;
  const step = data.length > 1 ? width / (data.length - 1) : 0;

  const coords = data.map((d, i) => ({
    x: i * step,
    y: height - ((d.value - min) / range) * height,
  }));
  const linePoints = coords.map((c) => `${c.x},${c.y}`).join(" ");
  const gradientId = `linechart-${color.replace("#", "")}`;

  return (
    <div className={cn("w-full", className)}>
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="w-full" style={{ height }}>
        {showArea && (
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity="0.25" />
              <stop offset="100%" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>
        )}
        {showArea && <polygon points={`0,${height} ${linePoints} ${width},${height}`} fill={`url(#${gradientId})`} />}
        <polyline points={linePoints} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="mt-2 flex justify-between text-xs text-slate-500">
        {data.map((d) => (
          <span key={d.label} className="truncate">
            {d.label}
          </span>
        ))}
      </div>
    </div>
  );
}
