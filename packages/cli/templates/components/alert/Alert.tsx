import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "info" | "success" | "warning" | "error";

export interface AlertProps {
  variant?: Variant;
  title?: string;
  children?: ReactNode;
  className?: string;
}

const variantClasses: Record<Variant, string> = {
  info: "bg-blue-50 text-blue-800 ring-1 ring-blue-200",
  success: "bg-green-50 text-green-800 ring-1 ring-green-200",
  warning: "bg-amber-50 text-amber-800 ring-1 ring-amber-200",
  error: "bg-red-50 text-red-800 ring-1 ring-red-200",
};

export function Alert({ variant = "info", title, children, className }: AlertProps) {
  return (
    <div className={cn("rounded-lg px-4 py-3 text-sm", variantClasses[variant], className)} role="alert">
      {title && <p className="font-semibold">{title}</p>}
      {children && <div className={title ? "mt-1" : undefined}>{children}</div>}
    </div>
  );
}
