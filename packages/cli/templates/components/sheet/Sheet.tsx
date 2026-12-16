import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Side = "bottom" | "top";

export interface SheetProps {
  open: boolean;
  onClose: () => void;
  side?: Side;
  title?: ReactNode;
  children?: ReactNode;
  className?: string;
}

const slideClasses: Record<Side, string> = {
  bottom: "inset-x-0 bottom-0 rounded-t-2xl",
  top: "inset-x-0 top-0 rounded-b-2xl",
};

export function Sheet({ open, onClose, side = "bottom", title, children, className }: SheetProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-slate-900/50" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        className={cn(
          "absolute flex max-h-[85vh] flex-col bg-white shadow-xl",
          slideClasses[side],
          className
        )}
      >
        {side === "bottom" && (
          <div className="flex justify-center py-2">
            <div className="h-1.5 w-10 rounded-full bg-slate-300" />
          </div>
        )}
        {title && (
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
            <h2 className="text-base font-semibold text-slate-900">{title}</h2>
            <button onClick={onClose} aria-label="Close" className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600">✕</button>
          </div>
        )}
        <div className="flex-1 overflow-y-auto px-5 py-4 text-sm text-slate-600">{children}</div>
      </div>
    </div>
  );
}
