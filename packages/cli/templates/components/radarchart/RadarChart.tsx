import { cn } from "@/lib/cn";

export interface RadarChartProps {
  labels: string[];
  values: number[];
  max?: number;
  size?: number;
  color?: string;
  className?: string;
}

/** A polygon ("spider") chart comparing one series across several axes/categories. */
export function RadarChart({ labels, values, max, size = 220, color = "#3b82f6", className }: RadarChartProps) {
  const center = size / 2;
  const radius = size / 2 - 28;
  const maxValue = max ?? Math.max(...values, 1);
  const angleStep = (Math.PI * 2) / labels.length;

  const pointAt = (i: number, fraction: number) => {
    const angle = -Math.PI / 2 + i * angleStep;
    return { x: center + radius * fraction * Math.cos(angle), y: center + radius * fraction * Math.sin(angle) };
  };

  const dataPoints = values.map((v, i) => pointAt(i, Math.min(1, v / maxValue)));
  const dataPolygon = dataPoints.map((p) => `${p.x},${p.y}`).join(" ");
  const gridLevels = [0.25, 0.5, 0.75, 1];

  return (
    <div className={cn("inline-block", className)}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {gridLevels.map((level) => (
          <polygon
            key={level}
            points={labels.map((_, i) => `${pointAt(i, level).x},${pointAt(i, level).y}`).join(" ")}
            fill="none"
            stroke="#e2e8f0"
          />
        ))}
        {labels.map((label, i) => {
          const edge = pointAt(i, 1);
          return <line key={label} x1={center} y1={center} x2={edge.x} y2={edge.y} stroke="#e2e8f0" />;
        })}
        <polygon points={dataPolygon} fill={color} fillOpacity="0.25" stroke={color} strokeWidth="2" />
        {dataPoints.map((p, i) => (
          <circle key={labels[i]} cx={p.x} cy={p.y} r="3" fill={color} />
        ))}
        {labels.map((label, i) => {
          const p = pointAt(i, 1.18);
          return (
            <text key={label} x={p.x} y={p.y} textAnchor="middle" dominantBaseline="middle" className="fill-slate-500" fontSize="10">
              {label}
            </text>
          );
        })}
      </svg>
    </div>
  );
}
