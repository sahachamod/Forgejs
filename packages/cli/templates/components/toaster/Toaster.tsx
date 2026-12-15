import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { Toast, type ToastProps } from "./Toast";

export interface ToastOptions {
  variant?: ToastProps["variant"];
  title: string;
  description?: ReactNode;
  /** Milliseconds before auto-dismiss. 0 disables auto-dismiss. Default: 4000. */
  duration?: number;
}

interface ActiveToast extends ToastOptions {
  id: number;
}

interface ToastContextValue {
  toast: (options: ToastOptions) => number;
  dismiss: (id: number) => void;
}

const ToastContext = createContext<ToastContextValue | undefined>(undefined);

let nextId = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ActiveToast[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (options: ToastOptions) => {
      const id = nextId++;
      setToasts((current) => [...current, { id, ...options }]);
      const duration = options.duration ?? 4000;
      if (duration > 0) {
        setTimeout(() => dismiss(id), duration);
      }
      return id;
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ toast, dismiss }}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[100] flex flex-col items-center gap-2 sm:left-auto sm:right-4 sm:items-end">
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto">
            <Toast variant={t.variant} title={t.title} description={t.description} onClose={() => dismiss(t.id)} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

/**
 * Wrap your app once in <ToastProvider> (e.g. in main.tsx), then call this
 * from any component: const { toast } = useToast(); toast({ variant: "success", title: "Saved" });
 */
export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within a <ToastProvider>");
  return ctx;
}
