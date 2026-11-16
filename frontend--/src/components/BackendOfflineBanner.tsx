import React from "react";
import { AlertOctagon, RefreshCw, ServerCrash } from "lucide-react";
import { API_BASE_URL } from "../services/api";

interface BackendOfflineBannerProps {
  onRetry: () => void;
  retrying?: boolean;
}

export const BackendOfflineBanner: React.FC<BackendOfflineBannerProps> = ({
  onRetry,
  retrying = false,
}) => {
  return (
    <div className="relative overflow-hidden mb-6 rounded-lg border border-rose-500/50 bg-rose-950/20 p-4 shadow-[0_0_25px_rgba(255,42,109,0.15)]">
      <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-rose-500 to-transparent animate-pulse" />
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded bg-rose-900/40 border border-rose-500/40 text-rose-400 mt-0.5">
            <ServerCrash className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs uppercase tracking-widest text-rose-400 font-bold flex items-center gap-1.5">
                <AlertOctagon className="w-3.5 h-3.5" />
                Backend Connection Unavailable
              </span>
            </div>
            <p className="text-sm text-zinc-300 mt-1">
              Could not establish connection to the Spring Boot service at{" "}
              <code className="text-rose-300 bg-rose-950/60 px-1.5 py-0.5 rounded font-mono text-xs">
                {API_BASE_URL}
              </code>
            </p>
            <p className="text-xs text-zinc-400 mt-0.5">
              Make sure your backend application is running (<code className="text-zinc-300">./mvnw spring-boot:run</code> on port 8080).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-center">
          <button
            onClick={onRetry}
            disabled={retrying}
            className="flex items-center gap-2 px-3.5 py-2 rounded bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/40 text-rose-300 text-xs font-mono font-semibold transition disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${retrying ? "animate-spin" : ""}`} />
            RETRY CONNECTION
          </button>
        </div>
      </div>
    </div>
  );
};
