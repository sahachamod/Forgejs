import { useState, useEffect } from "react";
import { cn } from "@/lib/cn";

export interface CountdownProps {
  targetDate: Date;
  onComplete?: () => void;
  className?: string;
}

function pad(n: number) { return String(n).padStart(2, "0"); }

function diff(target: Date) {
  const ms = Math.max(0, target.getTime() - Date.now());
  return {
    days: Math.floor(ms / 86400000),
    hours: Math.floor((ms % 86400000) / 3600000),
    minutes: Math.floor((ms % 3600000) / 60000),
    seconds: Math.floor((ms % 60000) / 1000),
    done: ms === 0,
  };
}

export function Countdown({ targetDate, onComplete, className }: CountdownProps) {
  const [time, setTime] = useState(() => diff(targetDate));

  useEffect(() => {
    const id = setInterval(() => {
      const t = diff(targetDate);
      setTime(t);
      if (t.done) { clearInterval(id); onComplete?.(); }
    }, 1000);
    return () => clearInterval(id);
  }, [targetDate, onComplete]);

  const units = [
    { label: "Days", value: time.days },
    { label: "Hours", value: time.hours },
    { label: "Min", value: time.minutes },
    { label: "Sec", value: time.seconds },
  ];

  return (
    <div className={cn("flex gap-3", className)}>
      {units.map((u) => (
        <div key={u.label} className="flex flex-col items-center">
          <span className="rounded-lg bg-slate-900 px-3 py-2 text-2xl font-bold tabular-nums text-white">
            {pad(u.value)}
          </span>
          <span className="mt-1 text-xs text-slate-500">{u.label}</span>
        </div>
      ))}
    </div>
  );
}
