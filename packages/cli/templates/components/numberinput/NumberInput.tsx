import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export interface NumberInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> {
  label?: string;
  error?: string;
  value: number;
  onChange: (value: number) => void;
  step?: number;
}

export function NumberInput({ label, error, value, onChange, step = 1, min, max, className, id, ...props }: NumberInputProps) {
  const inputId = id ?? "number-input";

  const clamp = (n: number) => {
    if (min !== undefined) n = Math.max(Number(min), n);
    if (max !== undefined) n = Math.min(Number(max), n);
    return n;
  };

  return (
    <div className="flex flex-col gap-1.5">
      {label && <label htmlFor={inputId} className="text-sm font-medium text-slate-700">{label}</label>}
      <div className="flex">
        <button
          type="button"
          onClick={() => onChange(clamp(value - step))}
          className="rounded-l-lg border border-r-0 border-slate-300 px-3 text-slate-600 hover:bg-slate-50"
        >
          −
        </button>
        <input
          id={inputId}
          type="number"
          value={value}
          step={step}
          min={min}
          max={max}
          onChange={(e) => onChange(clamp(Number(e.target.value)))}
          className={cn(
            "w-full border border-slate-300 bg-white px-3 py-2 text-center text-sm text-slate-900 outline-none",
            "focus:border-slate-400 focus:ring-2 focus:ring-slate-200 [&::-webkit-inner-spin-button]:appearance-none",
            error && "border-red-400",
            className
          )}
          {...props}
        />
        <button
          type="button"
          onClick={() => onChange(clamp(value + step))}
          className="rounded-r-lg border border-l-0 border-slate-300 px-3 text-slate-600 hover:bg-slate-50"
        >
          +
        </button>
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}
