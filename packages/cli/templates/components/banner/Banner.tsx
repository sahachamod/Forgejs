import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "info" | "success" | "warning" | "error";

export interface BannerProps {
  variant?: Variant;
  children: ReactNode;
  onClose?: () => void;
  className?: string;
}

const variantClasses: Record<Variant, string> = {
  info: "bg-blue-50 text-blue-800 border-blue-200",
  success: "bg-green-50 text-green-800 border-green-200",
  warning: "bg-amber-50 text-amber-800 border-amber-200",
  error: "bg-red-50 text-red-800 border-red-200",
};

export function Banner({ variant = "info", children, onClose, className }: BannerProps) {
  return (
    <div className={cn("flex items-center gap-3 border-b px-4 py-2.5 text-sm", variantClasses[variant], className)}>
      <div className="flex-1">{children}</div>
      {onClose && (
        <button onClick={onClose} aria-label="Dismiss" className="shrink-0 opacity-60 hover:opacity-100">✕</button>
      )}
    </div>
  );
}
