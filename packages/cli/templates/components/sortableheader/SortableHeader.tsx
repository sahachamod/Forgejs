import { cn } from "@/lib/cn";

export type SortDirection = "asc" | "desc" | null;

export interface SortableHeaderProps {
  label: string;
  active: boolean;
  direction: SortDirection;
  onSort: () => void;
  className?: string;
}

export function SortableHeader({ label, active, direction, onSort, className }: SortableHeaderProps) {
  return (
    <button
      type="button"
      onClick={onSort}
      className={cn("inline-flex items-center gap-1 text-left text-sm font-semibold text-slate-600 hover:text-slate-900", className)}
    >
      {label}
      <span className={cn("flex flex-col", active ? "text-slate-900" : "text-slate-300")}>
        <svg className={cn("h-3 w-3", active && direction === "asc" ? "text-slate-900" : "")} viewBox="0 0 12 12" fill="currentColor">
          <path d="M6 2l4 4H2z" />
        </svg>
        <svg className={cn("-mt-1 h-3 w-3", active && direction === "desc" ? "text-slate-900" : "")} viewBox="0 0 12 12" fill="currentColor">
          <path d="M6 10L2 6h8z" />
        </svg>
      </span>
    </button>
  );
}
