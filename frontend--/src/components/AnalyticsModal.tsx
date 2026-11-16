import React, { useEffect, useState } from "react";
import { 
  X, 
  BarChart3, 
  CheckCircle2, 
  AlertOctagon, 
  Clock, 
  Activity, 
  ShieldAlert, 
  RefreshCw 
} from "lucide-react";
import type { MonitorAnalyticsResponse } from "../services/api";
import { getMonitorAnalytics } from "../services/api";

interface AnalyticsModalProps {
  monitorId: string | null;
  monitorName?: string;
  onClose: () => void;
}

export const AnalyticsModal: React.FC<AnalyticsModalProps> = ({
  monitorId,
  monitorName,
  onClose,
}) => {
  const [analytics, setAnalytics] = useState<MonitorAnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!monitorId) return;

    let isMounted = true;
    setLoading(true);
    setError(null);

    getMonitorAnalytics(monitorId)
      .then((data) => {
        if (isMounted) {
          setAnalytics(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          setError(
            err?.response?.data?.message ||
              "Could not load telemetry metrics for this monitor."
          );
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [monitorId]);

  if (!monitorId) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="w-full max-w-2xl rounded-xl bg-zinc-950 border border-zinc-800 shadow-2xl relative overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-1 bg-gradient-to-r from-cyan-500 via-emerald-400 to-rose-500" />

        <div className="p-6">
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-zinc-800/80">
            <div>
              <span className="text-[11px] font-mono tracking-widest text-cyan-400 uppercase font-bold flex items-center gap-1.5">
                <BarChart3 className="w-3.5 h-3.5 text-cyan-400" />
                Live Telemetry & Performance Analytics
              </span>
              <h2 className="text-xl font-bold text-white mt-1">
                {monitorName || analytics?.monitorName || "Endpoint Analytics"}
              </h2>
              <p className="text-xs text-zinc-400 font-mono mt-0.5">
                Target UUID: <span className="text-zinc-300">{monitorId}</span>
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          {loading && (
            <div className="py-16 flex flex-col items-center justify-center gap-3">
              <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin" />
              <p className="text-xs font-mono text-zinc-400 tracking-wider uppercase">
                Aggregating synthetic probe statistics...
              </p>
            </div>
          )}

          {error && !loading && (
            <div className="my-6 p-4 rounded-lg bg-rose-950/30 border border-rose-500/40 text-rose-300 text-xs font-mono">
              <div className="font-bold flex items-center gap-2 mb-1">
                <AlertOctagon className="w-4 h-4 text-rose-400" />
                Error Querying Analytics
              </div>
              <p>{error}</p>
            </div>
          )}

          {analytics && !loading && (
            <div className="mt-6 space-y-6">
              {/* Top stats 3 columns */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Uptime */}
                <div className="p-4 rounded-lg bg-zinc-900/60 border border-zinc-800/90 relative overflow-hidden group">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono uppercase text-zinc-400 font-medium">
                      Uptime %
                    </span>
                    <Activity className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="text-3xl font-mono font-bold text-emerald-400 mt-2">
                    {analytics.uptimePercentage.toFixed(1)}%
                  </div>
                  <div className="w-full bg-zinc-800 h-1.5 rounded-full mt-3 overflow-hidden">
                    <div
                      className="bg-emerald-400 h-full rounded-full shadow-[0_0_8px_#00ff88]"
                      style={{ width: `${Math.min(100, analytics.uptimePercentage)}%` }}
                    />
                  </div>
                </div>

                {/* Avg Latency */}
                <div className="p-4 rounded-lg bg-zinc-900/60 border border-zinc-800/90 relative overflow-hidden group">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono uppercase text-zinc-400 font-medium">
                      Avg Response Time
                    </span>
                    <Clock className="w-4 h-4 text-cyan-400" />
                  </div>
                  <div className="text-3xl font-mono font-bold text-cyan-400 mt-2">
                    {Math.round(analytics.averageLatencyMs)}{" "}
                    <span className="text-sm font-normal text-zinc-400">ms</span>
                  </div>
                  <div className="text-[11px] font-mono text-zinc-500 mt-3">
                    Calculated over {analytics.totalChecks} probe executions
                  </div>
                </div>

                {/* Total Incidents */}
                <div className="p-4 rounded-lg bg-zinc-900/60 border border-zinc-800/90 relative overflow-hidden group">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono uppercase text-zinc-400 font-medium">
                      Total Incidents
                    </span>
                    <ShieldAlert className={`w-4 h-4 ${analytics.totalIncidents > 0 ? "text-rose-400" : "text-zinc-500"}`} />
                  </div>
                  <div className={`text-3xl font-mono font-bold mt-2 ${analytics.totalIncidents > 0 ? "text-rose-500" : "text-zinc-300"}`}>
                    {analytics.totalIncidents}
                  </div>
                  <div className="text-[11px] font-mono text-zinc-500 mt-3">
                    {analytics.totalIncidents === 0
                      ? "Zero outages recorded"
                      : "Service degradation events"}
                  </div>
                </div>
              </div>

              {/* Execution breakdown bar */}
              <div className="p-5 rounded-lg bg-zinc-900/40 border border-zinc-800/90">
                <div className="flex items-center justify-between mb-3 text-xs font-mono">
                  <span className="text-zinc-300 uppercase tracking-wider font-semibold">
                    Synthetic Checks Breakdown
                  </span>
                  <span className="text-zinc-400">
                    Total: <strong className="text-white">{analytics.totalChecks}</strong>
                  </span>
                </div>

                <div className="w-full h-4 bg-zinc-800/90 rounded-md overflow-hidden flex">
                  {analytics.totalChecks > 0 ? (
                    <>
                      <div
                        style={{
                          width: `${(analytics.successfulChecks / analytics.totalChecks) * 100}%`,
                        }}
                        className="bg-emerald-500 h-full transition-all duration-500 relative group"
                        title={`Success: ${analytics.successfulChecks}`}
                      />
                      <div
                        style={{
                          width: `${(analytics.failedChecks / analytics.totalChecks) * 100}%`,
                        }}
                        className="bg-rose-500 h-full transition-all duration-500 relative group"
                        title={`Failed: ${analytics.failedChecks}`}
                      />
                    </>
                  ) : (
                    <div className="w-full h-full bg-zinc-800 text-[10px] text-zinc-500 flex items-center justify-center font-mono">
                      NO RUN DATA YET
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4 mt-4 pt-3 border-t border-zinc-800/60 text-xs font-mono">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span className="text-zinc-400">Successful Probes:</span>
                    <span className="text-emerald-400 font-bold ml-auto">
                      {analytics.successfulChecks}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <AlertOctagon className="w-4 h-4 text-rose-500" />
                    <span className="text-zinc-400">Failed Probes:</span>
                    <span className="text-rose-500 font-bold ml-auto">
                      {analytics.failedChecks}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-end pt-5 border-t border-zinc-800/80 mt-6">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-zinc-900 text-zinc-300 hover:text-white border border-zinc-800 text-xs font-mono uppercase tracking-wider transition"
            >
              Close Window
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
