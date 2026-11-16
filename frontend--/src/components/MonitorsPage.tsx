import React, { useState } from "react";
import { 
  Plus, 
  Play, 
  BarChart3, 
  Trash2, 
  Globe, 
  Search, 
  ToggleLeft, 
  ToggleRight, 
  ExternalLink 
} from "lucide-react";
import type { Monitor, CheckResultResponse } from "../services/api";

interface MonitorsPageProps {
  monitors: Monitor[];
  latestCheckResults: Record<string, CheckResultResponse>;
  checkingMap: Record<string, boolean>;
  onOpenCreateModal: () => void;
  onRunCheck: (id: string, name: string) => Promise<void>;
  onOpenAnalytics: (id: string, name: string) => void;
  onDeleteMonitor: (id: string, name: string) => Promise<void>;
  onToggleMonitor: (id: string, currentEnabled: boolean) => Promise<void>;
}

export const MonitorsPage: React.FC<MonitorsPageProps> = ({
  monitors,
  latestCheckResults,
  checkingMap,
  onOpenCreateModal,
  onRunCheck,
  onOpenAnalytics,
  onDeleteMonitor,
  onToggleMonitor,
}) => {
  const [search, setSearch] = useState("");
  const [filterMethod, setFilterMethod] = useState<string>("ALL");
  const [filterStatus, setFilterStatus] = useState<string>("ALL");

  const filteredMonitors = monitors.filter((m) => {
    const matchesSearch =
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.url.toLowerCase().includes(search.toLowerCase());

    const matchesMethod =
      filterMethod === "ALL" || m.httpMethod.toUpperCase() === filterMethod;

    const check = latestCheckResults[m.id];
    let matchesStatus = true;
    if (filterStatus === "HEALTHY") {
      matchesStatus = check?.outcome === "SUCCESS";
    } else if (filterStatus === "FAILING") {
      matchesStatus = check?.outcome === "FAILED";
    } else if (filterStatus === "PAUSED") {
      matchesStatus = !m.enabled;
    }

    return matchesSearch && matchesMethod && matchesStatus;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div>
          <span className="text-[11px] font-mono tracking-widest uppercase text-cyan-400 font-bold">
            PROBE INVENTORY & TARGET CONFIG
          </span>
          <h1 className="text-2xl font-bold text-white tracking-tight mt-1">
            API Monitors Management
          </h1>
          <p className="text-xs text-zinc-400 font-mono mt-0.5">
            Configure periodic synthetics, test endpoints on-demand, and monitor SLAs.
          </p>
        </div>

        <button
          onClick={onOpenCreateModal}
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-mono font-bold uppercase tracking-wider transition shadow-[0_0_15px_rgba(0,245,255,0.3)] self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add Endpoint Monitor
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by monitor name or URL..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-zinc-900 border border-zinc-800 focus:border-cyan-400 focus:outline-none text-white text-xs font-mono placeholder:text-zinc-600 focus:ring-1 focus:ring-cyan-400 transition"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={filterMethod}
            onChange={(e) => setFilterMethod(e.target.value)}
            className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 focus:border-cyan-400 focus:outline-none text-cyan-400 text-xs font-mono font-bold"
          >
            <option value="ALL">ALL METHODS</option>
            <option value="GET">GET</option>
            <option value="POST">POST</option>
            <option value="PUT">PUT</option>
            <option value="DELETE">DELETE</option>
          </select>

          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 focus:border-cyan-400 focus:outline-none text-zinc-300 text-xs font-mono"
          >
            <option value="ALL">ALL STATUSES</option>
            <option value="HEALTHY">HEALTHY ONLY</option>
            <option value="FAILING">FAILING ONLY</option>
            <option value="PAUSED">PAUSED</option>
          </select>
        </div>
      </div>

      {/* Monitors List / Table */}
      {filteredMonitors.length === 0 ? (
        <div className="p-12 rounded-xl bg-zinc-900/40 border border-zinc-800/80 text-center">
          <Globe className="w-10 h-10 text-zinc-600 mx-auto mb-3" />
          <p className="text-sm text-zinc-300 font-mono">No monitors match current filters.</p>
          <p className="text-xs text-zinc-500 font-mono mt-1">
            Create a new monitor or reset the search query.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-zinc-800/80 bg-zinc-900/60 backdrop-blur-md">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 bg-zinc-950/80 text-[11px] font-mono text-zinc-400 uppercase tracking-wider">
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Method & Name</th>
                <th className="py-3 px-4">Target Endpoint</th>
                <th className="py-3 px-4">Interval</th>
                <th className="py-3 px-4">Expected</th>
                <th className="py-3 px-4">Latency</th>
                <th className="py-3 px-4">Active</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60 text-xs font-mono">
              {filteredMonitors.map((m) => {
                const check = latestCheckResults[m.id];
                const isChecking = checkingMap[m.id];
                const isSuccess = check?.outcome === "SUCCESS";
                const isFailure = check?.outcome === "FAILED";

                return (
                  <tr
                    key={m.id}
                    className="hover:bg-zinc-800/40 transition group"
                  >
                    {/* Status indicator */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase ${
                          !m.enabled
                            ? "bg-zinc-800 text-zinc-400 border border-zinc-700"
                            : isFailure
                            ? "bg-rose-950/80 text-rose-400 border border-rose-500/50 shadow-[0_0_8px_rgba(255,42,109,0.3)] animate-pulse"
                            : isSuccess
                            ? "bg-emerald-950/80 text-emerald-400 border border-emerald-500/40 shadow-[0_0_8px_rgba(0,255,136,0.2)]"
                            : "bg-zinc-800 text-zinc-400 border border-zinc-700"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            !m.enabled
                              ? "bg-zinc-500"
                              : isFailure
                              ? "bg-rose-500"
                              : isSuccess
                              ? "bg-emerald-400"
                              : "bg-zinc-500"
                          }`}
                        />
                        {!m.enabled ? "PAUSED" : isFailure ? "FAIL" : isSuccess ? "PASS" : "IDLE"}
                      </span>
                    </td>

                    {/* Method & Name */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-zinc-800 text-cyan-400 border border-zinc-700">
                          {m.httpMethod}
                        </span>
                        <span className="font-bold text-white font-sans text-sm">
                          {m.name}
                        </span>
                      </div>
                    </td>

                    {/* URL */}
                    <td className="py-3 px-4 max-w-xs truncate text-zinc-400">
                      <a
                        href={m.url}
                        target="_blank"
                        rel="noreferrer"
                        className="hover:text-cyan-400 hover:underline flex items-center gap-1"
                        title={m.url}
                      >
                        <span className="truncate">{m.url}</span>
                        <ExternalLink className="w-3 h-3 flex-shrink-0 opacity-40 group-hover:opacity-100" />
                      </a>
                    </td>

                    {/* Interval */}
                    <td className="py-3 px-4 whitespace-nowrap text-zinc-300">
                      {m.intervalSeconds}s
                    </td>

                    {/* Expected Status Code */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="text-emerald-400 font-bold">
                        {m.expectedStatusCode}
                      </span>
                    </td>

                    {/* Latency */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      {check?.latencyMs !== undefined ? (
                        <span className="text-cyan-400 font-bold">
                          {check.latencyMs} ms
                        </span>
                      ) : (
                        <span className="text-zinc-600">--</span>
                      )}
                    </td>

                    {/* Enabled toggle */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <button
                        onClick={() => onToggleMonitor(m.id, m.enabled)}
                        title={m.enabled ? "Pause monitor" : "Enable monitor"}
                        className="text-zinc-400 hover:text-white transition"
                      >
                        {m.enabled ? (
                          <span className="flex items-center gap-1 text-emerald-400 text-[11px]">
                            <ToggleRight className="w-5 h-5 text-emerald-400" />
                            ON
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-zinc-500 text-[11px]">
                            <ToggleLeft className="w-5 h-5 text-zinc-600" />
                            OFF
                          </span>
                        )}
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {/* Run Check Button */}
                        <button
                          onClick={() => onRunCheck(m.id, m.name)}
                          disabled={isChecking}
                          title="Run Immediate Health Check"
                          className="flex items-center gap-1 px-2.5 py-1 rounded bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 transition text-xs font-bold disabled:opacity-50"
                        >
                          <Play className={`w-3 h-3 ${isChecking ? "animate-spin text-cyan-400" : ""}`} />
                          <span className="hidden sm:inline">Run Check</span>
                        </button>

                        {/* Analytics Button */}
                        <button
                          onClick={() => onOpenAnalytics(m.id, m.name)}
                          title="View Telemetry Analytics"
                          className="p-1.5 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white border border-zinc-700 transition"
                        >
                          <BarChart3 className="w-3.5 h-3.5 text-zinc-300" />
                        </button>

                        {/* Delete Button */}
                        <button
                          onClick={() => onDeleteMonitor(m.id, m.name)}
                          title="Delete Monitor"
                          className="p-1.5 rounded bg-rose-950/20 hover:bg-rose-950/60 border border-rose-500/30 text-rose-400 hover:text-rose-300 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
