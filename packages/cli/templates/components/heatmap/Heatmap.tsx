import { cn } from "@/lib/cn";

export interface HeatmapCell {
  value: number;
  label?: string;
}

export interface HeatmapProps {
  rows: string[];
  columns: string[];
  data: HeatmapCell[][];
  color?: string;
  className?: string;
}

/** A grid of cells shaded by value, e.g. an activity calendar or a correlation matrix. `data[rowIndex][colIndex]`. */
export function Heatmap({ rows, columns, data, color = "59, 130, 246", className }: HeatmapProps) {
  const max = Math.max(1, ...data.flat().map((c) => c.value));

  return (
    <div className={cn("overflow-x-auto", className)}>
      <table className="border-separate" style={{ borderSpacing: 4 }}>
        <thead>
          <tr>
            <th />
            {columns.map((col) => (
              <th key={col} className="px-1 text-xs font-medium text-slate-500">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row}>
              <th className="pr-2 text-right text-xs font-medium text-slate-500">{row}</th>
              {columns.map((col, j) => {
                const cell = data[i]?.[j];
                const intensity = cell ? Math.min(1, cell.value / max) : 0;
                return (
                  <td key={col}>
                    <div
                      className="h-6 w-6 rounded"
                      title={cell?.label ?? String(cell?.value ?? "")}
                      style={{ backgroundColor: `rgba(${color}, ${0.08 + intensity * 0.82})` }}
                    />
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
