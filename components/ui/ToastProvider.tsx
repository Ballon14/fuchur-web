"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from "lucide-react";

type ToastType = "success" | "error" | "warning" | "info";

interface ToastItem {
  id: string;
  type: ToastType;
  title?: string;
  message: string;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType, title?: string) => void;
  success: (message: string, title?: string) => void;
  error: (message: string, title?: string) => void;
  warning: (message: string, title?: string) => void;
  info: (message: string, title?: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const TOAST_STYLES: Record<
  ToastType,
  { border: string; iconBg: string; icon: typeof CheckCircle2; iconColor: string; defaultTitle: string }
> = {
  success: {
    border: "border-emerald-500/35",
    iconBg: "bg-emerald-500/15",
    icon: CheckCircle2,
    iconColor: "text-emerald-400",
    defaultTitle: "Berhasil",
  },
  error: {
    border: "border-rose-500/35",
    iconBg: "bg-rose-500/15",
    icon: AlertCircle,
    iconColor: "text-rose-400",
    defaultTitle: "Gagal",
  },
  warning: {
    border: "border-amber-500/35",
    iconBg: "bg-amber-500/15",
    icon: AlertTriangle,
    iconColor: "text-amber-400",
    defaultTitle: "Perhatian",
  },
  info: {
    border: "border-violet-500/35",
    iconBg: "bg-violet-500/15",
    icon: Info,
    iconColor: "text-violet-400",
    defaultTitle: "Informasi",
  },
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastType = "info", title?: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { id, type, title, message }]);
      setTimeout(() => {
        dismiss(id);
      }, 4500);
    },
    [dismiss]
  );

  const value = useMemo<ToastContextValue>(
    () => ({
      showToast,
      success: (msg, title) => showToast(msg, "success", title),
      error: (msg, title) => showToast(msg, "error", title),
      warning: (msg, title) => showToast(msg, "warning", title),
      info: (msg, title) => showToast(msg, "info", title),
    }),
    [showToast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div className="fixed top-5 right-5 z-[100] flex flex-col gap-3 w-full max-w-sm pointer-events-none px-4 sm:px-0">
        <AnimatePresence>
          {toasts.map((t) => {
            const cfg = TOAST_STYLES[t.type];
            const Icon = cfg.icon;
            return (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: -14, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 40, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className={`pointer-events-auto rounded-2xl bg-[#111827]/95 backdrop-blur-xl border ${cfg.border} shadow-[0_18px_50px_rgba(0,0,0,0.65)] p-4 flex items-start gap-3`}
              >
                <div
                  className={`w-9 h-9 rounded-xl ${cfg.iconBg} flex items-center justify-center shrink-0`}
                >
                  <Icon size={17} className={cfg.iconColor} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-white">
                    {t.title ?? cfg.defaultTitle}
                  </p>
                  <p className="text-xs text-gray-300 mt-0.5 leading-relaxed break-words">
                    {t.message}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => dismiss(t.id)}
                  aria-label="Tutup notifikasi"
                  className="p-1 rounded-lg text-gray-500 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
                >
                  <X size={14} />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
}
