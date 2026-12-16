import { cn } from "@/lib/cn";

type Variant = "error" | "success" | "warning";

export interface InlineAlertProps {
  variant?: Variant;
  message: string;
  className?: string;
}

const variantClasses: Record<Variant, string> = {
  error: "text-red-500",
  success: "text-green-600",
  warning: "text-amber-600",
};

export function InlineAlert({ variant = "error", message, className }: InlineAlertProps) {
  return (
    <p className={cn("flex items-center gap-1.5 text-xs", variantClasses[variant], className)}>
      {variant === "error" && <span>●</span>}
      {variant === "success" && <span>✓</span>}
      {variant === "warning" && <span>⚠</span>}
      {message}
    </p>
  );
}
