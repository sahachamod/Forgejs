import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface MarqueeProps {
  children: ReactNode;
  speed?: number;
  pauseOnHover?: boolean;
  className?: string;
}

export function Marquee({ children, speed = 40, pauseOnHover = true, className }: MarqueeProps) {
  const style = { "--marquee-speed": `${speed}s` } as React.CSSProperties;

  return (
    <div className={cn("overflow-hidden", className)} style={style}>
      <style>{`
        @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        .forge-marquee { display: flex; width: max-content; animation: marquee var(--marquee-speed) linear infinite; }
        ${pauseOnHover ? ".forge-marquee:hover { animation-play-state: paused; }" : ""}
      `}</style>
      <div className="forge-marquee">
        <div className="flex shrink-0 items-center gap-8">{children}</div>
        <div className="flex shrink-0 items-center gap-8" aria-hidden="true">{children}</div>
      </div>
    </div>
  );
}
