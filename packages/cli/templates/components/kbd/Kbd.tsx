import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface KbdProps {
  children: ReactNode;
  className?: string;
}

export function Kbd({ children, className }: KbdProps) {
  return (
    <kbd
      className={cn(
        "inline-flex items-center justify-center rounded border border-slate-300 bg-slate-50 px-1.5 py-0.5 font-mono text-xs text-slate-600 shadow-sm",
        className
      )}
    >
      {children}
    </kbd>
  );
}
