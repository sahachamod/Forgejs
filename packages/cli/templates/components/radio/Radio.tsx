import { cn } from "@/lib/cn";

export interface RadioOption {
  label: string;
  value: string;
}

export interface RadioGroupProps {
  name: string;
  options: RadioOption[];
  value?: string;
  onChange?: (value: string) => void;
  className?: string;
}

export function RadioGroup({ name, options, value, onChange, className }: RadioGroupProps) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {options.map((option) => (
        <label key={option.value} className="inline-flex items-center gap-2 text-sm text-slate-700">
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange?.(option.value)}
            className="h-4 w-4 border-slate-300 text-slate-900 focus:ring-2 focus:ring-slate-400 focus:ring-offset-0"
          />
          {option.label}
        </label>
      ))}
    </div>
  );
}
