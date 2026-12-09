import React from "react";
import { 
  Activity, 
  AlertTriangle, 
  Clock, 
  CheckCircle2, 
  ArrowUpRight, 
  Zap, 
  Server,
  Play
} from "lucide-react";
import type { Monitor, IncidentResponse, CheckResultResponse } from "../services/api";

interface DashboardOverviewProps {
  monitors: Monitor[];
  incidents: IncidentResponse[];
  latestCheckResults: Record<string, CheckResultResponse>;
  onNavigateToMonitors: () => void;
  onNavigateToIncidents: () => void;
  onRunCheck: (id: string, name: string) => Promise<void>;
  checkingMap: Record<string, boolean>;
  onOpenAnalytics: (id: string, name: string) => void;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  monitors,
  incidents,
  latestCheckResults,
  onNavigateToMonitors,
  onNavigateToIncidents,
  onRunCheck,
  checkingMap,
  onOpenAnalytics,
}) => {
  const totalMonitors = monitors.length;
  const activeMonitors = monitors.filter((m) => m.enabled).length;
  const openIncidents = incidents.filter((i) => i.status === "OPEN");

  // Calculate approximate average latency and uptime from known recent checks
  const resultsList = Object.values(latestCheckResults);
  const avgLatency =
    resultsList.length > 0
      ? Math.round(
          resultsList.reduce((acc, curr) => acc + (curr.latencyMs || 0), 0) /
            resultsList.length
        )
      : null;

  const successfulCount = resultsList.filter(
    (r) => r.outcome === "SUCCESS"
  ).length;
  const avgUptimePercentage =
    resultsList.length > 0
      ? ((successfulCount / resultsList.length) * 100).toFixed(1)
      : "99.9";

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Banner / System HUD */}
      <div className="relative overflow-hidden rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-6 cyber-grid">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="flex h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
              <span className="text-[11px] font-mono tracking-widest uppercase text-cyan-400 font-bold">
                SYSTEM TELEMETRY & OPERATIONS
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white font-sans">
              Mission Control Overview
            </h1>
            <p className="text-sm text-zinc-400 mt-1 max-w-2xl font-sans">
              Real-time synthetic API probes, latency degradation tracking, and automated outage incident alerts.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onNavigateToMonitors}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-mono font-bold uppercase tracking-wider transition shadow-[0_0_15px_rgba(0,245,255,0.25)]"
            >
              <Server className="w-4 h-4" />
              Manage Probes
            </button>
            <button
              onClick={onNavigateToIncidents}
              className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 hover:border-rose-500/50 text-zinc-300 hover:text-rose-400 text-xs font-mono font-medium uppercase tracking-wider transition"
            >
              <AlertTriangle className="w-4 h-4" />
              Incident Log
            </button>
          </div>
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Monitors */}
        <div className="p-5 rounded-xl bg-zinc-900/75 border border-zinc-800/80 backdrop-blur-md relative overflow-hidden group hover:border-cyan-500/40 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-zinc-400">
              Total Monitors
            </span>
            <div className="p-2 rounded bg-cyan-950/40 border border-cyan-500/20 text-cyan-400">
              <Server className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono text-white">
              {totalMonitors}
            </span>
            <span className="text-xs font-mono text-zinc-400">
              ({activeMonitors} Active)
            </span>
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-[11px] font-mono text-cyan-400">
            <Zap className="w-3.5 h-3.5" />
            <span>Configured synthetic probes</span>
          </div>
        </div>

        {/* Card 2: Open Incidents */}
        <div 
          onClick={onNavigateToIncidents}
          className={`p-5 rounded-xl bg-zinc-900/75 border backdrop-blur-md relative overflow-hidden group cursor-pointer transition ${
            openIncidents.length > 0 
              ? "border-rose-500/60 shadow-[0_0_20px_rgba(255,42,109,0.15)]" 
              : "border-zinc-800/80 hover:border-zinc-700"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-zinc-400">
              Open Incidents
            </span>
            <div className={`p-2 rounded border ${
              openIncidents.length > 0
                ? "bg-rose-950/50 border-rose-500/40 text-rose-400 animate-pulse"
                : "bg-zinc-800/50 border-zinc-700 text-zinc-400"
            }`}>
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className={`text-3xl font-bold font-mono ${
              openIncidents.length > 0 ? "text-rose-500" : "text-white"
            }`}>
              {openIncidents.length}
            </span>
            <span className="text-xs font-mono text-zinc-500">
              active failure{openIncidents.length === 1 ? "" : "s"}
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between text-[11px] font-mono">
            <span className={openIncidents.length > 0 ? "text-rose-400 font-bold" : "text-emerald-400"}>
              {openIncidents.length > 0 ? "Requires urgent attention" : "All services operational"}
            </span>
            <ArrowUpRight className="w-3.5 h-3.5 text-zinc-500 group-hover:text-white transition" />
          </div>
        </div>

        {/* Card 3: Average Uptime */}
        <div className="p-5 rounded-xl bg-zinc-900/75 border border-zinc-800/80 backdrop-blur-md relative overflow-hidden group hover:border-emerald-500/40 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-zinc-400">
              Average Uptime
            </span>
            <div className="p-2 rounded bg-emerald-950/40 border border-emerald-500/20 text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono text-emerald-400">
              {avgUptimePercentage}%
            </span>
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-[11px] font-mono text-emerald-400/80">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>Target SLA: &gt; 99.5%</span>
          </div>
        </div>

        {/* Card 4: Average Latency */}
        <div className="p-5 rounded-xl bg-zinc-900/75 border border-zinc-800/80 backdrop-blur-md relative overflow-hidden group hover:border-cyan-500/40 transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono uppercase tracking-wider text-zinc-400">
              Average Latency
            </span>
            <div className="p-2 rounded bg-cyan-950/40 border border-cyan-500/20 text-cyan-400">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold font-mono text-cyan-400">
              {avgLatency !== null ? avgLatency : "--"}
            </span>
            <span className="text-sm font-mono text-zinc-400">ms</span>
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-[11px] font-mono text-zinc-400">
            <span>Aggregated across active probes</span>
          </div>
        </div>
      </div>

      {/* Quick Status Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Activity className="w-5 h-5 text-cyan-400" />
              Live Endpoint Status Grid
            </h2>
            <p className="text-xs text-zinc-400 font-mono">
              Current health status and instantaneous latency per target monitor
            </p>
          </div>

          <button
            onClick={onNavigateToMonitors}
            className="text-xs font-mono text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition"
          >
            View all ({monitors.length})
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {monitors.length === 0 ? (
          <div className="p-10 rounded-xl bg-zinc-900/30 border border-zinc-800/60 text-center">
            <p className="text-sm text-zinc-400 font-mono">No monitors configured yet.</p>
            <button
              onClick={onNavigateToMonitors}
              className="mt-3 px-4 py-2 rounded bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/30 font-mono text-xs transition"
            >
              Add Your First Monitor
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {monitors.map((m) => {
              const latest = latestCheckResults[m.id];
              const isChecking = checkingMap[m.id];
              const isHealthy = latest?.outcome === "SUCCESS";
              const isFailing = latest !== undefined && latest.outcome !== "SUCCESS";
              const hasRun = !!latest;

              return (
                <div
                  key={m.id}
                  className={`p-4 rounded-xl bg-zinc-900/75 border backdrop-blur-md transition-all relative overflow-hidden flex flex-col justify-between ${
                    isFailing
                      ? "border-rose-500/50 shadow-[0_0_15px_rgba(255,42,109,0.15)] ring-1 ring-rose-500/30"
                      : isHealthy
                      ? "border-emerald-500/30 hover:border-emerald-500/50"
                      : "border-zinc-800 hover:border-zinc-700"
                  }`}
                >
                  <div>
                    {/* Status badge & Method */}
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-zinc-800 text-cyan-400 border border-zinc-700">
                          {m.httpMethod}
                        </span>
                        <span
                          className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold tracking-wide uppercase ${
                            !m.enabled
                              ? "bg-zinc-800 text-zinc-400 border border-zinc-700"
                              : isFailing
                              ? "bg-rose-950/70 text-rose-400 border border-rose-500/40"
                              : isHealthy
                              ? "bg-emerald-950/70 text-emerald-400 border border-emerald-500/40"
                              : "bg-zinc-800 text-zinc-400 border border-zinc-700"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              !m.enabled
                                ? "bg-zinc-500"
                                : isFailing
                                ? "bg-rose-500 animate-pulse"
                                : isHealthy
                                ? "bg-emerald-400 shadow-[0_0_8px_#00ff88]"
                                : "bg-zinc-500"
                            }`}
                          />
                          {!m.enabled ? "Paused" : isFailing ? "Failing" : isHealthy ? "Healthy" : "Pending"}
                        </span>
                      </div>

                      <div className="text-right">
                        {latest?.latencyMs !== undefined ? (
                          <span className="text-xs font-mono font-bold text-cyan-400">
                            {latest.latencyMs} ms
                          </span>
                        ) : (
                          <span className="text-xs font-mono text-zinc-500">-- ms</span>
                        )}
                      </div>
                    </div>

                    {/* Name & URL */}
                    <h3 className="text-sm font-bold text-white tracking-tight truncate" title={m.name}>
                      {m.name}
                    </h3>
                    <p
                      className="text-xs text-zinc-400 font-mono truncate mt-0.5 hover:text-zinc-300"
                      title={m.url}
                    >
                      {m.url}
                    </p>
                  </div>

                  {/* Footer actions inside card */}
                  <div className="mt-4 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs font-mono">
                    <span className="text-[11px] text-zinc-400">
                      {hasRun
                        ? `HTTP ${latest.httpStatusCode || "ERR"}`
                        : `Every ${m.intervalSeconds}s`}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onOpenAnalytics(m.id, m.name)}
                        className="px-2 py-1 rounded bg-zinc-800/80 hover:bg-zinc-700 text-zinc-300 hover:text-white transition text-[11px]"
                      >
                        Analytics
                      </button>
                      <button
                        onClick={() => onRunCheck(m.id, m.name)}
                        disabled={isChecking}
                        className="flex items-center gap-1 px-2.5 py-1 rounded bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-300 transition text-[11px] font-bold disabled:opacity-50"
                      >
                        <Play className={`w-3 h-3 ${isChecking ? "animate-spin" : ""}`} />
                        {isChecking ? "Testing" : "Test"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
