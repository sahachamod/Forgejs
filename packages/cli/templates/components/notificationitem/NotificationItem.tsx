import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface NotificationItemProps {
  title: string;
  description?: string;
  timestamp?: string;
  icon?: ReactNode;
  unread?: boolean;
  onClick?: () => void;
  className?: string;
}

export function NotificationItem({ title, description, timestamp, icon, unread = false, onClick, className }: NotificationItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50",
        unread && "bg-blue-50/50",
        className
      )}
    >
      <div className="relative shrink-0">
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-500">
          {icon ?? (
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
            </svg>
          )}
        </div>
        {unread && <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-blue-500" />}
      </div>
      <div className="min-w-0 flex-1">
        <p className={cn("truncate text-sm", unread ? "font-semibold text-slate-900" : "text-slate-700")}>{title}</p>
        {description && <p className="mt-0.5 truncate text-xs text-slate-500">{description}</p>}
      </div>
      {timestamp && <span className="shrink-0 text-xs text-slate-400">{timestamp}</span>}
    </button>
  );
}
