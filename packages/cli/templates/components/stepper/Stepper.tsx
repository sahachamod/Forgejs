import { cn } from "@/lib/cn";

export interface StepperProps {
  steps: string[];
  current: number;
  className?: string;
}

export function Stepper({ steps, current, className }: StepperProps) {
  return (
    <ol className={cn("flex items-center", className)}>
      {steps.map((step, index) => {
        const state = index < current ? "done" : index === current ? "active" : "upcoming";
        return (
          <li key={step} className={cn("flex items-center", index < steps.length - 1 && "flex-1")}>
            <div className="flex flex-col items-center gap-1.5">
              <span
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold",
                  state === "done" && "bg-slate-900 text-white",
                  state === "active" && "border-2 border-slate-900 text-slate-900",
                  state === "upcoming" && "border border-slate-300 text-slate-400"
                )}
              >
                {state === "done" ? "✓" : index + 1}
              </span>
              <span className={cn("text-xs", state === "upcoming" ? "text-slate-400" : "text-slate-700")}>{step}</span>
            </div>
            {index < steps.length - 1 && <div className={cn("mx-2 h-px flex-1", index < current ? "bg-slate-900" : "bg-slate-200")} />}
          </li>
        );
      })}
    </ol>
  );
}
