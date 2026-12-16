import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface AspectRatioProps extends HTMLAttributes<HTMLDivElement> {
  ratio?: number;
  children: ReactNode;
}

export function AspectRatio({ ratio = 16 / 9, children, className, style, ...props }: AspectRatioProps) {
  return (
    <div
      className={cn("relative w-full overflow-hidden", className)}
      style={{ ...style, paddingBottom: `${(1 / ratio) * 100}%` }}
      {...props}
    >
      <div className="absolute inset-0">{children}</div>
    </div>
  );
}
