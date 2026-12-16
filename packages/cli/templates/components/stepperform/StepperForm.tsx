import { useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface StepperFormStep {
  title: string;
  content: ReactNode;
}

export interface StepperFormProps {
  steps: StepperFormStep[];
  onComplete: () => void;
  className?: string;
}

export function StepperForm({ steps, onComplete, className }: StepperFormProps) {
  const [current, setCurrent] = useState(0);
  const isLast = current === steps.length - 1;

  return (
    <div className={cn("w-full", className)}>
      <div className="mb-6 flex items-center gap-2">
        {steps.map((step, i) => (
          <div key={step.title} className="flex items-center gap-2">
            <div
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold",
                i < current ? "bg-green-500 text-white" :
                i === current ? "bg-slate-900 text-white" :
                "bg-slate-200 text-slate-500"
              )}
            >
              {i < current ? "✓" : i + 1}
            </div>
            <span className={cn("hidden text-sm sm:inline", i === current ? "font-medium text-slate-900" : "text-slate-500")}>
              {step.title}
            </span>
            {i < steps.length - 1 && <div className="h-px w-8 bg-slate-200" />}
          </div>
        ))}
      </div>
      <div className="mb-6">{steps[current]?.content}</div>
      <div className="flex justify-between">
        <button
          type="button"
          onClick={() => setCurrent((c) => c - 1)}
          disabled={current === 0}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          Back
        </button>
        <button
          type="button"
          onClick={() => isLast ? onComplete() : setCurrent((c) => c + 1)}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
        >
          {isLast ? "Complete" : "Next"}
        </button>
      </div>
    </div>
  );
}
