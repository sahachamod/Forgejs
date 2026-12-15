import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
}

export function Checkbox({ label, className, id, ...props }: CheckboxProps) {
  const inputId = id ?? props.name;
  return (
    <label htmlFor={inputId} className={cn("inline-flex items-center gap-2 text-sm text-slate-700", props.disabled && "opacity-50")}>
      <input
        id={inputId}
        type="checkbox"
        className={cn(
          "h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-2 focus:ring-slate-400 focus:ring-offset-0",
          className
        )}
        {...props}
      />
      {label}
    </label>
  );
}
