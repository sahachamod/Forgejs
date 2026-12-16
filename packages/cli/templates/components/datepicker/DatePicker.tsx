import { useState, useRef, useEffect } from "react";
import { cn } from "@/lib/cn";

export interface DatePickerProps {
  value?: Date;
  onChange?: (date: Date) => void;
  placeholder?: string;
  label?: string;
  className?: string;
}

const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

function daysInMonth(y: number, m: number) { return new Date(y, m + 1, 0).getDate(); }
function startDay(y: number, m: number) { return new Date(y, m, 1).getDay(); }
function isSameDay(a: Date, b: Date) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }
function fmt(d: Date) { return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }); }

export function DatePicker({ value, onChange, placeholder = "Pick a date", label, className }: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const today = new Date();
  const [view, setView] = useState({ year: value?.getFullYear() ?? today.getFullYear(), month: value?.getMonth() ?? today.getMonth() });
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const total = daysInMonth(view.year, view.month);
  const offset = startDay(view.year, view.month);
  const cells = Array.from({ length: offset }, () => null).concat(Array.from({ length: total }, (_, i) => i + 1));
  const prev = () => setView((v) => v.month === 0 ? { year: v.year - 1, month: 11 } : { ...v, month: v.month - 1 });
  const next = () => setView((v) => v.month === 11 ? { year: v.year + 1, month: 0 } : { ...v, month: v.month + 1 });
  const monthLabel = new Date(view.year, view.month).toLocaleString("default", { month: "long", year: "numeric" });

  return (
    <div ref={ref} className={cn("relative", className)}>
      {label && <label className="mb-1.5 block text-sm font-medium text-slate-700">{label}</label>}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 hover:border-slate-400"
      >
        <span className={value ? "text-slate-900" : "text-slate-400"}>{value ? fmt(value) : placeholder}</span>
        <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      </button>
      {open && (
        <div className="absolute z-30 mt-1 w-72 rounded-xl border border-slate-200 bg-white p-4 shadow-lg">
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
              const isSelected = value && isSameDay(date, value);
              const isToday = isSameDay(date, today);
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => { onChange?.(date); setOpen(false); }}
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
      )}
    </div>
  );
}
