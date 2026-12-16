import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export interface ScrollAreaProps extends HTMLAttributes<HTMLDivElement> {
  maxHeight?: string;
}

export function ScrollArea({ maxHeight = "24rem", className, style, ...props }: ScrollAreaProps) {
  return (
    <div
      className={cn(
        "overflow-y-auto",
        "[&::-webkit-scrollbar]:w-1.5",
        "[&::-webkit-scrollbar-track]:bg-transparent",
        "[&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300",
        "hover:[&::-webkit-scrollbar-thumb]:bg-slate-400",
        className
      )}
      style={{ ...style, maxHeight }}
      {...props}
    />
  );
}
