import { useState, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface HoverCardProps {
  trigger: ReactNode;
  children: ReactNode;
  openDelay?: number;
  closeDelay?: number;
  className?: string;
}

export function HoverCard({ trigger, children, openDelay = 200, closeDelay = 150, className }: HoverCardProps) {
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  const show = () => { clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(true), openDelay); };
  const hide = () => { clearTimeout(timer.current); timer.current = setTimeout(() => setOpen(false), closeDelay); };

  return (
    <div className="relative inline-block" onMouseEnter={show} onMouseLeave={hide}>
      {trigger}
      {open && (
        <div
          className={cn(
            "absolute left-1/2 top-full z-30 mt-2 -translate-x-1/2 rounded-xl border border-slate-200 bg-white p-4 shadow-lg",
            "min-w-[220px] text-sm text-slate-600",
            className
          )}
        >
          {children}
        </div>
      )}
    </div>
  );
}
