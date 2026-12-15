import { cn } from "@/lib/cn";

export interface RatingProps {
  value: number;
  max?: number;
  onChange?: (value: number) => void;
  className?: string;
}

export function Rating({ value, max = 5, onChange, className }: RatingProps) {
  const stars = Array.from({ length: max }, (_, i) => i + 1);
  return (
    <div className={cn("inline-flex gap-1", className)} role={onChange ? "radiogroup" : undefined}>
      {stars.map((star) => (
        <button
          key={star}
          type="button"
          disabled={!onChange}
          onClick={() => onChange?.(star)}
          aria-label={`${star} star${star > 1 ? "s" : ""}`}
          className={cn(
            "text-lg leading-none",
            star <= value ? "text-amber-400" : "text-slate-200",
            onChange && "cursor-pointer hover:text-amber-300"
          )}
        >
          ★
        </button>
      ))}
    </div>
  );
}
