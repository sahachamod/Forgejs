import { cn } from "@/lib/cn";

export interface DividerProps {
  label?: string;
  orientation?: "horizontal" | "vertical";
  className?: string;
}

export function Divider({ label, orientation = "horizontal", className }: DividerProps) {
  if (orientation === "vertical") {
    return <div className={cn("w-px self-stretch bg-slate-200", className)} />;
  }

  if (!label) {
    return <hr className={cn("border-slate-200", className)} />;
  }

  return (
    <div className={cn("flex items-center gap-3 text-xs text-slate-400", className)}>
      <div className="h-px flex-1 bg-slate-200" />
      {label}
      <div className="h-px flex-1 bg-slate-200" />
    </div>
  );
}
