import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface KanbanCard {
  id: string;
  content: ReactNode;
}

export interface KanbanColumnProps {
  title: string;
  cards: KanbanCard[];
  count?: number;
  headerAction?: ReactNode;
  className?: string;
}

export function KanbanColumn({ title, cards, count, headerAction, className }: KanbanColumnProps) {
  return (
    <div className={cn("flex w-72 shrink-0 flex-col rounded-xl bg-slate-50", className)}>
      <div className="flex items-center gap-2 px-3 py-3">
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        {count !== undefined && (
          <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-600">{count}</span>
        )}
        <div className="flex-1" />
        {headerAction}
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto px-3 pb-3">
        {cards.map((card) => (
          <div key={card.id} className="rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-700 shadow-sm">
            {card.content}
          </div>
        ))}
      </div>
    </div>
  );
}
