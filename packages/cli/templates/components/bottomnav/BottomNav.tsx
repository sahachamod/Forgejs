import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface BottomNavItem {
  key: string;
  label: string;
  icon: ReactNode;
}

export interface BottomNavProps {
  items: BottomNavItem[];
  active: string;
  onChange: (key: string) => void;
  className?: string;
}

export function BottomNav({ items, active, onChange, className }: BottomNavProps) {
  return (
    <nav className={cn("fixed inset-x-0 bottom-0 z-40 flex border-t border-slate-200 bg-white", className)}>
      {items.map((item) => (
        <button
          key={item.key}
          type="button"
          onClick={() => onChange(item.key)}
          className={cn(
            "flex flex-1 flex-col items-center gap-0.5 py-2 text-xs transition-colors",
            active === item.key ? "text-slate-900" : "text-slate-400"
          )}
        >
          <span className="text-lg">{item.icon}</span>
          {item.label}
        </button>
      ))}
    </nav>
  );
}
