import React from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export interface ToastMessage {
  id: string;
  type: "success" | "error" | "info";
  title: string;
  message?: string;
  meta?: {
    latencyMs?: number;
    statusCode?: number | null;
    outcome?: string;
  };
}

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-md w-full pointer-events-none">
      {toasts.map((toast) => {
        const isSuccess = toast.type === "success";
        const isError = toast.type === "error";

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start justify-between gap-3 p-4 rounded-lg border backdrop-blur-md transition-all duration-300 shadow-2xl ${
              isSuccess
                ? "bg-zinc-950/95 border-emerald-500/50 shadow-[0_0_20px_rgba(0,255,136,0.2)] text-emerald-300"
                : isError
                ? "bg-zinc-950/95 border-rose-500/50 shadow-[0_0_20px_rgba(255,42,109,0.25)] text-rose-300"
                : "bg-zinc-950/95 border-cyan-500/50 shadow-[0_0_20px_rgba(0,245,255,0.2)] text-cyan-300"
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="mt-0.5">
                {isSuccess && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
                {isError && <AlertCircle className="w-5 h-5 text-rose-400" />}
                {!isSuccess && !isError && <Info className="w-5 h-5 text-cyan-400" />}
              </div>
              <div className="flex-1">
                <div className="text-xs font-mono font-bold tracking-wide uppercase">
                  {toast.title}
                </div>
                {toast.message && (
                  <p className="text-xs text-zinc-300 mt-1 leading-relaxed">
                    {toast.message}
                  </p>
                )}
                {toast.meta && (
                  <div className="flex flex-wrap gap-2 mt-2 pt-2 border-t border-zinc-800 text-[11px] font-mono">
                    {toast.meta.outcome && (
                      <span
                        className={`px-1.5 py-0.5 rounded font-bold ${
                          toast.meta.outcome === "SUCCESS"
                            ? "bg-emerald-950 text-emerald-400 border border-emerald-500/30"
                            : "bg-rose-950 text-rose-400 border border-rose-500/30"
                        }`}
                      >
                        {toast.meta.outcome}
                      </span>
                    )}
                    {toast.meta.statusCode !== undefined && toast.meta.statusCode !== null && (
                      <span className="px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-700 text-zinc-200">
                        STATUS: {toast.meta.statusCode}
                      </span>
                    )}
                    {toast.meta.latencyMs !== undefined && (
                      <span className="px-1.5 py-0.5 rounded bg-zinc-900 border border-cyan-500/30 text-cyan-400">
                        {toast.meta.latencyMs} ms
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
            <button
              onClick={() => onDismiss(toast.id)}
              className="text-zinc-500 hover:text-zinc-200 p-1 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
