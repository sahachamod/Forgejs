import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface ActivityItem {
  id: string;
  icon?: ReactNode;
  content: ReactNode;
  timestamp: string;
}

export interface ActivityFeedProps {
  items: ActivityItem[];
  className?: string;
}

export function ActivityFeed({ items, className }: ActivityFeedProps) {
  return (
    <div className={cn("flow-root", className)}>
      <ul className="space-y-0">
        {items.map((item, i) => (
          <li key={item.id} className="relative pb-6">
            {i < items.length - 1 && (
              <span className="absolute left-4 top-8 -ml-px h-full w-0.5 bg-slate-200" aria-hidden="true" />
            )}
            <div className="relative flex items-start gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500 ring-4 ring-white">
                {item.icon ?? (
                  <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 8 8"><circle cx="4" cy="4" r="3" /></svg>
                )}
              </div>
              <div className="flex-1 min-w-0 pt-0.5">
                <div className="text-sm text-slate-700">{item.content}</div>
                <p className="mt-0.5 text-xs text-slate-400">{item.timestamp}</p>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
