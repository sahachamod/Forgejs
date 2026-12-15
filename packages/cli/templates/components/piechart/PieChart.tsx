import { cn } from "@/lib/cn";

export interface PieChartDatum {
  label: string;
  value: number;
  color?: string;
}

export interface PieChartProps {
  data: PieChartDatum[];
  size?: number;
  className?: string;
}

const DEFAULT_COLORS = ["#3b82f6", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"];

function slicePath(cx: number, cy: number, r: number, startAngle: number, endAngle: number): string {
  const toXY = (angle: number) => ({ x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) });
  const start = toXY(startAngle);
  const end = toXY(endAngle);
  const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
  return `M ${cx},${cy} L ${start.x},${start.y} A ${r},${r} 0 ${largeArc} 1 ${end.x},${end.y} Z`;
}

export function PieChart({ data, size = 160, className }: PieChartProps) {
  const total = data.reduce((sum, d) => sum + d.value, 0) || 1;
  const r = size / 2;
  let angle = -Math.PI / 2;

  return (
    <div className={cn("flex items-center gap-4", className)}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {data.map((d, i) => {
          const sweep = (d.value / total) * Math.PI * 2;
          const path = slicePath(r, r, r, angle, angle + sweep);
          angle += sweep;
          return <path key={d.label} d={path} fill={d.color ?? DEFAULT_COLORS[i % DEFAULT_COLORS.length]} />;
        })}
      </svg>
      <ul className="space-y-1 text-sm">
        {data.map((d, i) => (
          <li key={d.label} className="flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: d.color ?? DEFAULT_COLORS[i % DEFAULT_COLORS.length] }}
            />
            <span className="text-slate-600">{d.label}</span>
            <span className="ml-auto font-medium text-slate-900">{Math.round((d.value / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
