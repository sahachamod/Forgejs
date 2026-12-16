import { useState, useRef, useEffect, type ReactNode, type MouseEvent } from "react";
import { cn } from "@/lib/cn";

export interface ContextMenuItem {
  label: string;
  icon?: ReactNode;
  shortcut?: string;
  danger?: boolean;
  disabled?: boolean;
  onSelect: () => void;
}

export interface ContextMenuProps {
  items: ContextMenuItem[];
  children: ReactNode;
  className?: string;
}

export function ContextMenu({ items, children, className }: ContextMenuProps) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const ref = useRef<HTMLDivElement>(null);

  const handleContext = (e: MouseEvent) => {
    e.preventDefault();
    setPos({ x: e.clientX, y: e.clientY });
  };

  useEffect(() => {
    if (!pos) return;
    const close = () => setPos(null);
    document.addEventListener("click", close);
    document.addEventListener("contextmenu", close);
    return () => { document.removeEventListener("click", close); document.removeEventListener("contextmenu", close); };
  }, [pos]);

  return (
    <div ref={ref} onContextMenu={handleContext} className={className}>
      {children}
      {pos && (
        <div
          className="fixed z-50 min-w-[160px] rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
          style={{ left: pos.x, top: pos.y }}
        >
          {items.map((item) => (
            <button
              key={item.label}
              onClick={() => { if (!item.disabled) { item.onSelect(); setPos(null); } }}
              disabled={item.disabled}
              className={cn(
                "flex w-full items-center gap-3 px-3 py-1.5 text-sm",
                item.disabled ? "cursor-not-allowed opacity-40" : "hover:bg-slate-50",
                item.danger ? "text-red-600" : "text-slate-700"
              )}
            >
              {item.icon && <span className="w-4 text-slate-400">{item.icon}</span>}
              <span className="flex-1 text-left">{item.label}</span>
              {item.shortcut && <kbd className="text-xs text-slate-400">{item.shortcut}</kbd>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
