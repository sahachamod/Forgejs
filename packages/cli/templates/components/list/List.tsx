import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface ListItem {
  id: string;
  content: ReactNode;
  icon?: ReactNode;
  trailing?: ReactNode;
}

export interface ListProps {
  items: ListItem[];
  divided?: boolean;
  className?: string;
}

export function List({ items, divided = true, className }: ListProps) {
  return (
    <ul className={cn("rounded-xl border border-slate-200 bg-white", className)}>
      {items.map((item, i) => (
        <li
          key={item.id}
          className={cn(
            "flex items-center gap-3 px-4 py-3 text-sm",
            divided && i > 0 && "border-t border-slate-100"
          )}
        >
          {item.icon && <span className="shrink-0 text-slate-400">{item.icon}</span>}
          <span className="flex-1 text-slate-700">{item.content}</span>
          {item.trailing && <span className="shrink-0 text-slate-500">{item.trailing}</span>}
        </li>
      ))}
    </ul>
  );
}
