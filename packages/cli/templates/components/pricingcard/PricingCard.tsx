import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface PricingCardProps {
  title: string;
  price: string;
  period?: string;
  description?: string;
  features: string[];
  cta?: ReactNode;
  highlighted?: boolean;
  className?: string;
}

export function PricingCard({ title, price, period = "/mo", description, features, cta, highlighted = false, className }: PricingCardProps) {
  return (
    <div
      className={cn(
        "flex flex-col rounded-2xl border p-6",
        highlighted
          ? "border-slate-900 bg-slate-900 text-white shadow-lg"
          : "border-slate-200 bg-white text-slate-900",
        className
      )}
    >
      <h3 className="text-lg font-semibold">{title}</h3>
      {description && <p className={cn("mt-1 text-sm", highlighted ? "text-slate-300" : "text-slate-500")}>{description}</p>}
      <div className="mt-4 flex items-baseline gap-1">
        <span className="text-4xl font-bold">{price}</span>
        <span className={cn("text-sm", highlighted ? "text-slate-400" : "text-slate-500")}>{period}</span>
      </div>
      <ul className="mt-6 flex-1 space-y-3">
        {features.map((f) => (
          <li key={f} className="flex items-start gap-2 text-sm">
            <svg className={cn("mt-0.5 h-4 w-4 shrink-0", highlighted ? "text-green-400" : "text-green-500")} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            <span className={highlighted ? "text-slate-200" : "text-slate-600"}>{f}</span>
          </li>
        ))}
      </ul>
      {cta && <div className="mt-6">{cta}</div>}
    </div>
  );
}
