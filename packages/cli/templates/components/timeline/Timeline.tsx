import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface TimelineItem {
  title: string;
  description?: ReactNode;
  timestamp?: string;
}

export interface TimelineProps {
  items: TimelineItem[];
  className?: string;
}

export function Timeline({ items, className }: TimelineProps) {
  return (
    <ol className={cn("flex flex-col", className)}>
      {items.map((item, index) => (
        <li key={index} className="relative flex gap-4 pb-8 last:pb-0">
          {index < items.length - 1 && <span className="absolute top-3 left-[5px] h-full w-px bg-slate-200" aria-hidden="true" />}
          <span className="relative z-10 mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-slate-900" />
          <div className="flex flex-col gap-0.5">
            <div className="flex items-baseline gap-2">
              <span className="text-sm font-medium text-slate-900">{item.title}</span>
              {item.timestamp && <span className="text-xs text-slate-400">{item.timestamp}</span>}
            </div>
            {item.description && <div className="text-sm text-slate-500">{item.description}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}
