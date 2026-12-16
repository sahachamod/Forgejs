import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type Direction = "vertical" | "horizontal";
type Gap = "none" | "xs" | "sm" | "md" | "lg" | "xl";

export interface StackProps extends HTMLAttributes<HTMLDivElement> {
  direction?: Direction;
  gap?: Gap;
  align?: "start" | "center" | "end" | "stretch";
}

const gapClasses: Record<Gap, string> = {
  none: "gap-0",
  xs: "gap-1",
  sm: "gap-2",
  md: "gap-4",
  lg: "gap-6",
  xl: "gap-8",
};

export function Stack({ direction = "vertical", gap = "md", align = "stretch", className, ...props }: StackProps) {
  return (
    <div
      className={cn(
        "flex",
        direction === "vertical" ? "flex-col" : "flex-row",
        gapClasses[gap],
        align === "start" && "items-start",
        align === "center" && "items-center",
        align === "end" && "items-end",
        align === "stretch" && "items-stretch",
        className
      )}
      {...props}
    />
  );
}
