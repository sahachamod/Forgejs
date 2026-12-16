import { cn } from "@/lib/cn";

export interface LoadingOverlayProps {
  visible: boolean;
  label?: string;
  className?: string;
}

export function LoadingOverlay({ visible, label = "Loading…", className }: LoadingOverlayProps) {
  if (!visible) return null;

  return (
    <div className={cn("absolute inset-0 z-40 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm", className)}>
      <svg className="h-8 w-8 animate-spin text-slate-600" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
      </svg>
      {label && <p className="mt-3 text-sm font-medium text-slate-600">{label}</p>}
    </div>
  );
}
