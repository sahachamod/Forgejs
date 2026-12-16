import { useState } from "react";
import { cn } from "@/lib/cn";

export interface CalendarProps {
  value?: Date;
  onChange?: (date: Date) => void;
  className?: string;
}

const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function daysInMonth(year: number, month: number) { return new Date(year, month + 1, 0).getDate(); }
function startDay(year: number, month: number) { return new Date(year, month, 1).getDay(); }

function isSameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export function Calendar({ value, onChange, className }: CalendarProps) {
  const today = new Date();
  const [view, setView] = useState({ year: value?.getFullYear() ?? today.getFullYear(), month: value?.getMonth() ?? today.getMonth() });

  const total = daysInMonth(view.year, view.month);
  const offset = startDay(view.year, view.month);
  const cells = Array.from({ length: offset }, () => null).concat(
    Array.from({ length: total }, (_, i) => i + 1)
  );

  const prev = () => setView((v) => v.month === 0 ? { year: v.year - 1, month: 11 } : { ...v, month: v.month - 1 });
  const next = () => setView((v) => v.month === 11 ? { year: v.year + 1, month: 0 } : { ...v, month: v.month + 1 });

  const monthLabel = new Date(view.year, view.month).toLocaleString("default", { month: "long", year: "numeric" });

  return (
    <div className={cn("w-72 rounded-xl border border-slate-200 bg-white p-4", className)}>
      <div className="mb-3 flex items-center justify-between">
        <button type="button" onClick={prev} className="rounded-md p-1 text-slate-500 hover:bg-slate-100">&lt;</button>
        <span className="text-sm font-semibold text-slate-900">{monthLabel}</span>
        <button type="button" onClick={next} className="rounded-md p-1 text-slate-500 hover:bg-slate-100">&gt;</button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-slate-400">
        {DAYS.map((d) => <span key={d} className="py-1">{d}</span>)}
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-sm">
        {cells.map((day, i) => {
          if (day === null) return <span key={`e${i}`} />;
          const date = new Date(view.year, view.month, day);
          const isToday = isSameDay(date, today);
          const isSelected = value && isSameDay(date, value);
          return (
            <button
              key={day}
              type="button"
              onClick={() => onChange?.(date)}
              className={cn(
                "rounded-md py-1.5 transition-colors",
                isSelected ? "bg-slate-900 font-semibold text-white" :
                isToday ? "font-semibold text-slate-900 ring-1 ring-slate-300" :
                "text-slate-700 hover:bg-slate-50"
              )}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}
