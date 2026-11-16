import React, { useState } from "react";
import { X, Plus, Globe, Clock, ShieldCheck, ArrowRight } from "lucide-react";
import type { CreateMonitorRequest } from "../services/api";

interface CreateMonitorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateMonitorRequest) => Promise<void>;
}

export const CreateMonitorModal: React.FC<CreateMonitorModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
}) => {
  const [name, setName] = useState("");
  const [url, setUrl] = useState("https://");
  const [httpMethod, setHttpMethod] = useState("GET");
  const [intervalSeconds, setIntervalSeconds] = useState(60);
  const [timeoutMs, setTimeoutMs] = useState(5000);
  const [expectedStatusCode, setExpectedStatusCode] = useState(200);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Monitor name is required");
      return;
    }
    if (!url.trim() || !url.startsWith("http")) {
      setError("A valid HTTP/HTTPS URL is required");
      return;
    }

    try {
      setSubmitting(true);
      await onSubmit({
        name: name.trim(),
        url: url.trim(),
        httpMethod,
        intervalSeconds: Number(intervalSeconds),
        timeoutMs: Number(timeoutMs),
        expectedStatusCode: Number(expectedStatusCode),
      });
      // reset & close
      setName("");
      setUrl("https://");
      setHttpMethod("GET");
      setIntervalSeconds(60);
      setTimeoutMs(5000);
      setExpectedStatusCode(200);
      onClose();
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Failed to create monitor. Ensure the backend is reachable."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="w-full max-w-xl rounded-xl bg-zinc-950 border border-zinc-800 shadow-2xl relative overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Accent top border */}
        <div className="h-1 bg-gradient-to-r from-cyan-500 via-emerald-400 to-cyan-500" />

        <div className="p-6">
          <div className="flex items-center justify-between pb-4 border-b border-zinc-800/80">
            <div>
              <span className="text-[11px] font-mono tracking-widest text-cyan-400 uppercase font-bold">
                [ Configure Synthetic Probe ]
              </span>
              <h2 className="text-lg font-bold text-white flex items-center gap-2 mt-1">
                <Plus className="w-5 h-5 text-cyan-400" />
                Create New Endpoint Monitor
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {error && (
            <div className="mt-4 p-3 rounded bg-rose-950/40 border border-rose-500/40 text-xs text-rose-300 font-mono">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-mono uppercase text-zinc-400 mb-1.5">
                Monitor Identifier / Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Auth Gateway Health, Payments API"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-zinc-900 border border-zinc-800 focus:border-cyan-400 focus:outline-none text-white text-sm font-sans placeholder:text-zinc-600 focus:ring-1 focus:ring-cyan-400 transition"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="sm:col-span-1">
                <label className="block text-xs font-mono uppercase text-zinc-400 mb-1.5">
                  Method
                </label>
                <select
                  value={httpMethod}
                  onChange={(e) => setHttpMethod(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg bg-zinc-900 border border-zinc-800 focus:border-cyan-400 focus:outline-none text-cyan-400 font-mono font-bold text-sm"
                >
                  <option value="GET">GET</option>
                  <option value="POST">POST</option>
                  <option value="PUT">PUT</option>
                  <option value="HEAD">HEAD</option>
                  <option value="DELETE">DELETE</option>
                </select>
              </div>

              <div className="sm:col-span-3">
                <label className="block text-xs font-mono uppercase text-zinc-400 mb-1.5 flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-cyan-400" />
                  Target URL
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://api.domain.com/health"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-lg bg-zinc-900 border border-zinc-800 focus:border-cyan-400 focus:outline-none text-zinc-100 text-sm font-mono placeholder:text-zinc-600 focus:ring-1 focus:ring-cyan-400 transition"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div>
                <label className="block text-xs font-mono uppercase text-zinc-400 mb-1.5 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-zinc-400" />
                  Interval (sec)
                </label>
                <input
                  type="number"
                  min="5"
                  max="86400"
                  required
                  value={intervalSeconds}
                  onChange={(e) => setIntervalSeconds(Math.max(5, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 focus:border-cyan-400 focus:outline-none text-white font-mono text-sm"
                />
                <span className="text-[10px] text-zinc-500 font-mono">e.g. 60s probe</span>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-zinc-400 mb-1.5 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-zinc-400" />
                  Timeout (ms)
                </label>
                <input
                  type="number"
                  min="500"
                  max="60000"
                  step="500"
                  required
                  value={timeoutMs}
                  onChange={(e) => setTimeoutMs(Math.max(500, Number(e.target.value)))}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 focus:border-cyan-400 focus:outline-none text-white font-mono text-sm"
                />
                <span className="text-[10px] text-zinc-500 font-mono">Max: 60000ms</span>
              </div>

              <div>
                <label className="block text-xs font-mono uppercase text-zinc-400 mb-1.5 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  Expected HTTP
                </label>
                <input
                  type="number"
                  min="100"
                  max="599"
                  required
                  value={expectedStatusCode}
                  onChange={(e) => setExpectedStatusCode(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 focus:border-emerald-400 focus:outline-none text-emerald-400 font-mono text-sm font-semibold"
                />
                <span className="text-[10px] text-zinc-500 font-mono">e.g. 200 OK</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-6 border-t border-zinc-800/80 mt-6">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800 text-xs font-mono uppercase tracking-wider transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex items-center gap-2 px-5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-mono font-bold uppercase tracking-wider transition shadow-[0_0_15px_rgba(0,245,255,0.3)] disabled:opacity-50"
              >
                {submitting ? "Deploying..." : "Deploy Monitor"}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
