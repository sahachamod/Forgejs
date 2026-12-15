import { cn } from "@/lib/cn";

type Size = "sm" | "md" | "lg";

export interface SpinnerProps {
  size?: Size;
  className?: string;
  label?: string;
}

const sizeClasses: Record<Size, string> = {
  sm: "h-4 w-4 border-2",
  md: "h-6 w-6 border-2",
  lg: "h-10 w-10 border-[3px]",
};

export function Spinner({ size = "md", className, label = "Loading" }: SpinnerProps) {
  return (
    <span
      role="status"
      aria-label={label}
      className={cn(
        "inline-block animate-spin rounded-full border-slate-200 border-t-slate-900",
        sizeClasses[size],
        className
      )}
    />
  );
}
