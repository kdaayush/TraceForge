import React from "react";
import { 
  Activity, 
  Layers, 
  AlertTriangle, 
  Radio, 
  Terminal, 
  RefreshCw,
  LogOut,
  UserCheck
} from "lucide-react";

interface NavbarProps {
  currentView: "dashboard" | "monitors" | "incidents";
  setCurrentView: (view: "dashboard" | "monitors" | "incidents") => void;
  openIncidentsCount: number;
  totalMonitorsCount: number;
  isBackendConnected: boolean;
  onRefresh: () => void;
  refreshing: boolean;
  userEmail?: string | null;
  onSignOut?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  setCurrentView,
  openIncidentsCount,
  totalMonitorsCount,
  isBackendConnected,
  onRefresh,
  refreshing,
  userEmail,
  onSignOut,
}) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-zinc-800/80 bg-[#030303]/85 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <div className="flex items-center gap-8">
            <div 
              className="flex items-center gap-3 cursor-pointer group"
              onClick={() => setCurrentView("dashboard")}
            >
              <div className="relative flex items-center justify-center w-10 h-10 rounded-lg bg-zinc-900 border border-cyan-500/40 shadow-inner group-hover:border-cyan-400 group-hover:shadow-[0_0_15px_rgba(0,245,255,0.35)] transition-all">
                <Radio className="w-5 h-5 text-cyan-400 animate-pulse-subtle" />
                <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                  <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isBackendConnected ? "bg-emerald-400" : "bg-rose-500"}`}></span>
                  <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${isBackendConnected ? "bg-emerald-400" : "bg-rose-500"}`}></span>
                </span>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-lg font-bold tracking-wider uppercase text-white font-mono">
                    Trace<span className="text-cyan-400">Forge</span>
                  </span>
                  <span className="px-1.5 py-0.5 text-[10px] font-mono tracking-widest uppercase bg-cyan-950/60 border border-cyan-500/30 text-cyan-400 rounded">
                    v1.0
                  </span>
                </div>
                <p className="text-[11px] text-zinc-400 font-mono tracking-tight flex items-center gap-1.5">
                  <Terminal className="w-3 h-3 text-cyan-500/70" />
                  API SYNTHETICS & INCIDENTS
                </p>
              </div>
            </div>

            {/* Navigation Tabs */}
            <nav className="hidden md:flex items-center gap-1.5">
              <button
                onClick={() => setCurrentView("dashboard")}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-mono font-medium transition-all ${
                  currentView === "dashboard"
                    ? "bg-zinc-800 text-cyan-400 border border-cyan-500/30 shadow-[0_0_12px_rgba(0,245,255,0.15)]"
                    : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60"
                }`}
              >
                <Activity className="w-4 h-4" />
                DASHBOARD
              </button>

              <button
                onClick={() => setCurrentView("monitors")}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-mono font-medium transition-all ${
                  currentView === "monitors"
                    ? "bg-zinc-800 text-cyan-400 border border-cyan-500/30 shadow-[0_0_12px_rgba(0,245,255,0.15)]"
                    : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60"
                }`}
              >
                <Layers className="w-4 h-4" />
                MONITORS
                {totalMonitorsCount > 0 && (
                  <span className="ml-1 px-1.5 py-0.2 bg-zinc-900 text-zinc-300 border border-zinc-700 rounded text-[10px]">
                    {totalMonitorsCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => setCurrentView("incidents")}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-md text-xs font-mono font-medium transition-all relative ${
                  currentView === "incidents"
                    ? "bg-zinc-800 text-rose-400 border border-rose-500/40 shadow-[0_0_12px_rgba(255,42,109,0.2)]"
                    : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60"
                }`}
              >
                <AlertTriangle className={`w-4 h-4 ${openIncidentsCount > 0 ? "text-rose-500 animate-bounce" : ""}`} />
                INCIDENTS
                {openIncidentsCount > 0 ? (
                  <span className="ml-1 px-1.5 py-0.2 bg-rose-950/80 text-rose-300 border border-rose-500/50 rounded-full text-[10px] animate-pulse">
                    {openIncidentsCount}
                  </span>
                ) : (
                  <span className="ml-1 px-1.5 py-0.2 bg-zinc-900 text-zinc-400 border border-zinc-800 rounded text-[10px]">
                    0
                  </span>
                )}
              </button>
            </nav>
          </div>

          {/* Right Action / Status indicators */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2 px-2.5 py-1 rounded bg-zinc-900/80 border border-zinc-800 text-xs font-mono">
              <span className={`w-2 h-2 rounded-full ${isBackendConnected ? "bg-emerald-400 shadow-[0_0_8px_#00ff88]" : "bg-rose-500 shadow-[0_0_8px_#ff2a6d]"}`} />
              <span className="text-zinc-300">
                API: {isBackendConnected ? (
                  <span className="text-emerald-400 font-semibold">ONLINE</span>
                ) : (
                  <span className="text-rose-400 font-semibold">OFFLINE</span>
                )}
              </span>
            </div>

            <button
              onClick={onRefresh}
              disabled={refreshing}
              title="Refresh all data"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-zinc-900 border border-zinc-800 hover:border-cyan-500/50 text-zinc-300 hover:text-cyan-400 transition text-xs font-mono disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin text-cyan-400" : ""}`} />
              <span className="hidden sm:inline">SYNC</span>
            </button>

            {userEmail && (
              <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded bg-zinc-900/80 border border-zinc-800 text-xs font-mono text-zinc-300 max-w-[190px]">
                <UserCheck className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <span className="truncate" title={userEmail}>
                  {userEmail}
                </span>
              </div>
            )}

            {onSignOut && (
              <button
                onClick={onSignOut}
                title="Sign out"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-zinc-900 border border-zinc-800 hover:border-rose-500/50 text-zinc-300 hover:text-rose-400 transition text-xs font-mono"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">SIGN OUT</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
