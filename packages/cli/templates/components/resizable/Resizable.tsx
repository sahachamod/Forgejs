import { useState, useCallback, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface ResizableProps {
  left: ReactNode;
  right: ReactNode;
  defaultWidth?: number;
  minWidth?: number;
  maxWidth?: number;
  className?: string;
}

export function Resizable({ left, right, defaultWidth = 50, minWidth = 20, maxWidth = 80, className }: ResizableProps) {
  const [width, setWidth] = useState(defaultWidth);
  const containerRef = useRef<HTMLDivElement>(null);

  const onMouseDown = useCallback(() => {
    const onMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      setWidth(Math.min(maxWidth, Math.max(minWidth, pct)));
    };
    const onUp = () => { document.removeEventListener("mousemove", onMove); document.removeEventListener("mouseup", onUp); };
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
  }, [minWidth, maxWidth]);

  return (
    <div ref={containerRef} className={cn("flex h-full", className)}>
      <div style={{ width: `${width}%` }} className="min-w-0 overflow-auto">{left}</div>
      <div
        onMouseDown={onMouseDown}
        className="flex w-1.5 shrink-0 cursor-col-resize items-center justify-center bg-slate-200 hover:bg-slate-300"
      >
        <div className="h-8 w-0.5 rounded-full bg-slate-400" />
      </div>
      <div className="min-w-0 flex-1 overflow-auto">{right}</div>
    </div>
  );
}
