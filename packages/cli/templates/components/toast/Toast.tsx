import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "info" | "success" | "warning" | "error";

export interface ToastProps {
  variant?: Variant;
  title: string;
  description?: ReactNode;
  onClose?: () => void;
  className?: string;
}

const variantAccent: Record<Variant, string> = {
  info: "border-l-blue-500",
  success: "border-l-green-500",
  warning: "border-l-amber-500",
  error: "border-l-red-500",
};

export function Toast({ variant = "info", title, description, onClose, className }: ToastProps) {
  return (
    <div
      role="status"
      className={cn(
        "flex w-80 max-w-[calc(100vw-2rem)] items-start gap-3 rounded-lg border-l-4 bg-white px-4 py-3 shadow-lg ring-1 ring-slate-200",
        variantAccent[variant],
        className
      )}
    >
      <div className="flex-1">
        <p className="text-sm font-semibold text-slate-900">{title}</p>
        {description && <p className="mt-0.5 text-sm text-slate-500">{description}</p>}
      </div>
      {onClose && (
        <button onClick={onClose} aria-label="Dismiss" className="text-slate-400 hover:text-slate-600">
          ✕
        </button>
      )}
    </div>
  );
}
