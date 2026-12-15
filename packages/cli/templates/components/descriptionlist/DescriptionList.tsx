import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface DescriptionItem {
  label: string;
  value: ReactNode;
}

export interface DescriptionListProps {
  items: DescriptionItem[];
  className?: string;
}

export function DescriptionList({ items, className }: DescriptionListProps) {
  return (
    <dl className={cn("divide-y divide-slate-100", className)}>
      {items.map((item) => (
        <div key={item.label} className="flex justify-between gap-4 py-2.5 text-sm">
          <dt className="text-slate-500">{item.label}</dt>
          <dd className="font-medium text-slate-900">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}
