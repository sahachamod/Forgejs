import type { InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
}

export function Slider({ label, className, ...props }: SliderProps) {
  return (
    <label className="flex flex-col gap-1 text-sm text-slate-700">
      {label}
      <input
        type="range"
        className={cn("h-1.5 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-slate-900", className)}
        {...props}
      />
    </label>
  );
}
