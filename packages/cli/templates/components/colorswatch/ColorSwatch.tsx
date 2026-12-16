import { cn } from "@/lib/cn";

export interface ColorSwatchProps {
  colors: string[];
  value: string;
  onChange: (color: string) => void;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeClasses = { sm: "h-6 w-6", md: "h-8 w-8", lg: "h-10 w-10" };

export function ColorSwatch({ colors, value, onChange, size = "md", className }: ColorSwatchProps) {
  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {colors.map((color) => (
        <button
          key={color}
          type="button"
          onClick={() => onChange(color)}
          className={cn(
            "rounded-full border-2 transition-transform hover:scale-110",
            sizeClasses[size],
            color === value ? "border-slate-900 ring-2 ring-slate-300" : "border-transparent"
          )}
          style={{ backgroundColor: color }}
          aria-label={color}
        />
      ))}
    </div>
  );
}
