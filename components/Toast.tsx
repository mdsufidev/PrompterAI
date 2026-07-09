"use client";

import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { createContext, useContext, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { uid } from "@/lib/utils";

type ToastKind = "success" | "info" | "error";
type ToastItem = { id: string; message: string; kind: ToastKind };

const ToastContext = createContext<{ showToast: (message: string, kind?: ToastKind) => void } | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const value = useMemo(
    () => ({
      showToast: (message: string, kind: ToastKind = "success") => {
        const toast = { id: uid("toast"), message, kind };
        setToasts((items) => [...items, toast]);
        window.setTimeout(() => setToasts((items) => items.filter((item) => item.id !== toast.id)), 2600);
      }
    }),
    []
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed right-4 top-20 z-50 grid w-[calc(100%-2rem)] gap-2 sm:w-96">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-3 text-sm shadow-soft dark:border-white/10 dark:bg-[#18191f]"
            >
              {toast.kind === "success" ? <CheckCircle2 className="text-emerald-500" size={18} /> : null}
              {toast.kind === "info" ? <Info className="text-blue-500" size={18} /> : null}
              {toast.kind === "error" ? <AlertCircle className="text-red-500" size={18} /> : null}
              <span className="flex-1 text-slate-800 dark:text-slate-100">{toast.message}</span>
              <button type="button" onClick={() => setToasts((items) => items.filter((item) => item.id !== toast.id))} aria-label="Dismiss toast">
                <X size={16} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used inside ToastProvider");
  return context;
}
