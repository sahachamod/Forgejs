import { useState } from "react";
import { cn } from "@/lib/cn";

export interface TruncateProps {
  text: string;
  maxLength?: number;
  showToggle?: boolean;
  className?: string;
}

export function Truncate({ text, maxLength = 150, showToggle = true, className }: TruncateProps) {
  const [expanded, setExpanded] = useState(false);
  const needsTruncation = text.length > maxLength;

  return (
    <span className={cn("text-sm text-slate-700", className)}>
      {expanded || !needsTruncation ? text : `${text.slice(0, maxLength)}…`}
      {showToggle && needsTruncation && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="ml-1 text-sm font-medium text-slate-500 hover:text-slate-700"
        >
          {expanded ? "Show less" : "Show more"}
        </button>
      )}
    </span>
  );
}
