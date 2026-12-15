import { useState, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export interface SearchInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "onChange"> {
  onChange?: (value: string) => void;
  onClear?: () => void;
}

export function SearchInput({ onChange, onClear, className, defaultValue, ...props }: SearchInputProps) {
  const [value, setValue] = useState((defaultValue as string) ?? "");

  return (
    <div className={cn("relative", className)}>
      <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">⌕</span>
      <input
        type="search"
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          onChange?.(e.target.value);
        }}
        className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-400"
        {...props}
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            setValue("");
            onChange?.("");
            onClear?.();
          }}
          className="absolute inset-y-0 right-2 flex items-center text-slate-400 hover:text-slate-600"
        >
          ✕
        </button>
      )}
    </div>
  );
}
