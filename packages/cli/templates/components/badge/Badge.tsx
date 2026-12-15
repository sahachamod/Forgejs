import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Color = "slate" | "blue" | "green" | "amber" | "red" | "purple";

export interface BadgeProps {
  color?: Color;
  children?: ReactNode;
  className?: string;
}

const colorClasses: Record<Color, string> = {
  slate: "bg-slate-100 text-slate-700",
  blue: "bg-blue-100 text-blue-700",
  green: "bg-green-100 text-green-700",
  amber: "bg-amber-100 text-amber-700",
  red: "bg-red-100 text-red-700",
  purple: "bg-purple-100 text-purple-700",
};

export function Badge({ color = "slate", children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        colorClasses[color],
        className
      )}
    >
      {children}
    </span>
  );
}
