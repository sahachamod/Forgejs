import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface AccordionItem {
  key: string;
  title: string;
  content: ReactNode;
}

export interface AccordionProps {
  items: AccordionItem[];
  allowMultiple?: boolean;
  className?: string;
}

export function Accordion({ items, allowMultiple = false, className }: AccordionProps) {
  const [openKeys, setOpenKeys] = useState<Set<string>>(new Set());

  function toggle(key: string) {
    setOpenKeys((prev) => {
      const next = allowMultiple ? new Set(prev) : new Set<string>();
      if (prev.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  }

  return (
    <div className={cn("divide-y divide-slate-200 rounded-xl border border-slate-200", className)}>
      {items.map((item) => {
        const isOpen = openKeys.has(item.key);
        return (
          <div key={item.key}>
            <button
              onClick={() => toggle(item.key)}
              className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium text-slate-900"
            >
              {item.title}
              <span className={cn("transition-transform", isOpen && "rotate-180")}>⌄</span>
            </button>
            {isOpen && <div className="px-4 pb-4 text-sm text-slate-600">{item.content}</div>}
          </div>
        );
      })}
    </div>
  );
}
