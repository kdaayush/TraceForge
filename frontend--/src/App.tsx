import { useEffect, useState, useCallback } from "react";
import type { Session } from "@supabase/supabase-js";
import axios from "axios";
import { Navbar } from "./components/Navbar";
import { AuthPage } from "./components/AuthPage";
import { BackendOfflineBanner } from "./components/BackendOfflineBanner";
import { ToastContainer } from "./components/ToastContainer";
import type { ToastMessage } from "./components/ToastContainer";
import { DashboardOverview } from "./components/DashboardOverview";
import { MonitorsPage } from "./components/MonitorsPage";
import { IncidentsPage } from "./components/IncidentsPage";
import { CreateMonitorModal } from "./components/CreateMonitorModal";
import { AnalyticsModal } from "./components/AnalyticsModal";
import { supabase, signOut } from "./supabaseClient";

import type {
  Monitor,
  IncidentResponse,
  AlertChannel,
  CheckResultResponse,
  CreateMonitorRequest,
  CreateAlertChannelRequest,
} from "./services/api";

import {
  getMonitors,
  createMonitor,
  deleteMonitor,
  toggleMonitor,
  triggerCheck,
  getIncidents,
  getAlertChannels,
  createAlertChannel,
  deleteAlertChannel,
} from "./services/api";

export function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(() => Boolean(supabase));
  const [currentView, setCurrentView] = useState<"dashboard" | "monitors" | "incidents">("dashboard");

  // Core backend data states
  const [monitors, setMonitors] = useState<Monitor[]>([]);
  const [incidents, setIncidents] = useState<IncidentResponse[]>([]);
  const [alertChannels, setAlertChannels] = useState<AlertChannel[]>([]);
  
  // Track check outcomes per monitor
  const [latestCheckResults, setLatestCheckResults] = useState<Record<string, CheckResultResponse>>({});
  const [checkingMap, setCheckingMap] = useState<Record<string, boolean>>({});

  // App connectivity & UX states
  const [isBackendConnected, setIsBackendConnected] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Modals state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [analyticsModalData, setAnalyticsModalData] = useState<{
    id: string;
    name: string;
  } | null>(null);

  const addToast = (toast: Omit<ToastMessage, "id">) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 6000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Restore Supabase session & subscribe to auth state changes
  useEffect(() => {
    if (!supabase) {
      return;
    }

    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      if (data.session?.access_token) {
        localStorage.setItem("supabase_token", data.session.access_token);
      } else {
        localStorage.removeItem("supabase_token");
      }
      setSession(data.session ?? null);
      setAuthLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (nextSession?.access_token) {
        localStorage.setItem("supabase_token", nextSession.access_token);
      } else {
        localStorage.removeItem("supabase_token");
      }
      setSession(nextSession ?? null);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut();
      setSession(null);
      setMonitors([]);
      setIncidents([]);
      setAlertChannels([]);
      setLatestCheckResults({});
    } catch {
      addToast({
        type: "error",
        title: "Sign Out Error",
        message: "Failed to clear Supabase session cleanly.",
      });
    }
  };

  // Fetch all core system data
  const loadAllData = useCallback(async (showToast = false) => {
    if (!session) return;

    try {
      setRefreshing(true);
      const [monitorsRes, incidentsRes, channelsRes] = await Promise.allSettled([
        getMonitors(),
        getIncidents(),
        getAlertChannels(),
      ]);

      const results = [monitorsRes, incidentsRes, channelsRes];
      const allRejected = results.every((r) => r.status === "rejected");
      const hasUnauthorized = results.some(
        (r) =>
          r.status === "rejected" &&
          axios.isAxiosError(r.reason) &&
          r.reason.response?.status === 401
      );

      if (hasUnauthorized) {
        setIsBackendConnected(true);
        addToast({
          type: "error",
          title: "Authentication Rejected",
          message: "Spring Boot rejected your Supabase JWT (401). Please sign in again.",
        });
        return;
      }

      if (allRejected) {
        setIsBackendConnected(false);
        return;
      }

      setIsBackendConnected(true);
      if (monitorsRes.status === "fulfilled") setMonitors(monitorsRes.value);
      if (incidentsRes.status === "fulfilled") setIncidents(incidentsRes.value);
      if (channelsRes.status === "fulfilled") setAlertChannels(channelsRes.value);

      if (showToast) {
        addToast({
          type: "info",
          title: "System Synchronized",
          message: "All metrics and telemetry feeds updated successfully.",
        });
      }
    } catch {
      setIsBackendConnected(false);
    } finally {
      setRefreshing(false);
    }
  }, [session]);

  // Initial fetch and 30s background poll once authenticated
  useEffect(() => {
    if (!session) return;
    loadAllData();
    const interval = setInterval(() => {
      loadAllData();
    }, 30000);
    return () => clearInterval(interval);
  }, [session, loadAllData]);

  // Run instant check handler
  const handleRunCheck = async (monitorId: string, monitorName: string) => {
    try {
      setCheckingMap((prev) => ({ ...prev, [monitorId]: true }));
      const result = await triggerCheck(monitorId);
      
      // Update result registry
      setLatestCheckResults((prev) => ({
        ...prev,
        [monitorId]: result,
      }));

      const isSuccess = result.outcome === "SUCCESS";
      addToast({
        type: isSuccess ? "success" : "error",
        title: `Check: ${monitorName}`,
        message: isSuccess
          ? `Status ${result.httpStatusCode ?? 200} OK — Probe executed in ${result.latencyMs}ms`
          : `Probe failed: ${result.errorMessage || `HTTP ${result.httpStatusCode || "Error"}`}`,
        meta: {
          outcome: result.outcome,
          latencyMs: result.latencyMs,
          statusCode: result.httpStatusCode,
        },
      });

      // Refresh incident state in case an incident opened/resolved
      getIncidents().then((data) => setIncidents(data)).catch(() => {});
    } catch (err: any) {
      addToast({
        type: "error",
        title: `Probe Execution Error (${monitorName})`,
        message: err?.response?.data?.message || err?.message || "Failed to trigger live check.",
      });
    } finally {
      setCheckingMap((prev) => ({ ...prev, [monitorId]: false }));
    }
  };

  // Create monitor handler
  const handleCreateMonitor = async (data: CreateMonitorRequest) => {
    const created = await createMonitor(data);
    setMonitors((prev) => [created, ...prev]);
    addToast({
      type: "success",
      title: "Monitor Deployed",
      message: `Endpoint probe "${created.name}" configured and active.`,
    });
  };

  // Toggle monitor enabled
  const handleToggleMonitor = async (id: string, currentEnabled: boolean) => {
    try {
      const updated = await toggleMonitor(id, !currentEnabled);
      setMonitors((prev) => prev.map((m) => (m.id === id ? updated : m)));
      addToast({
        type: "info",
        title: updated.enabled ? "Monitor Resumed" : "Monitor Paused",
        message: `Probe state toggled to ${updated.enabled ? "ACTIVE" : "PAUSED"}.`,
      });
    } catch {
      addToast({
        type: "error",
        title: "Toggle Failed",
        message: "Could not update monitor status.",
      });
    }
  };

  // Delete monitor handler
  const handleDeleteMonitor = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete monitor "${name}"?`)) {
      return;
    }
    try {
      await deleteMonitor(id);
      setMonitors((prev) => prev.filter((m) => m.id !== id));
      addToast({
        type: "info",
        title: "Monitor Removed",
        message: `Monitor "${name}" successfully deleted.`,
      });
    } catch (err: any) {
      addToast({
        type: "error",
        title: "Delete Failed",
        message: err?.response?.data?.message || "Failed to delete monitor.",
      });
    }
  };

  // Add Alert Channel handler
  const handleAddChannel = async (data: CreateAlertChannelRequest) => {
    const created = await createAlertChannel(data);
    setAlertChannels((prev) => [...prev, created]);
    addToast({
      type: "success",
      title: "Alert Channel Registered",
      message: `Webhook destination "${created.channelName}" is active.`,
    });
  };

  // Delete Alert Channel handler
  const handleDeleteChannel = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to remove alert channel "${name}"?`)) {
      return;
    }
    try {
      await deleteAlertChannel(id);
      setAlertChannels((prev) => prev.filter((c) => c.id !== id));
      addToast({
        type: "info",
        title: "Channel Removed",
        message: `Alert channel "${name}" deleted.`,
      });
    } catch (err: any) {
      addToast({
        type: "error",
        title: "Delete Failed",
        message: err?.response?.data?.message || "Failed to delete channel.",
      });
    }
  };

  const openIncidentsCount = incidents.filter((i) => i.status === "OPEN").length;

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#030303] text-zinc-300 flex items-center justify-center font-mono text-xs tracking-widest uppercase">
        Initializing TraceForge Session...
      </div>
    );
  }

  if (!session) {
    return (
      <AuthPage
        onAuthSuccess={(nextSession) => {
          setSession(nextSession);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#030303] text-zinc-100 flex flex-col font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Top Cyber Navigation Bar */}
      <Navbar
        currentView={currentView}
        setCurrentView={setCurrentView}
        openIncidentsCount={openIncidentsCount}
        totalMonitorsCount={monitors.length}
        isBackendConnected={isBackendConnected}
        onRefresh={() => loadAllData(true)}
        refreshing={refreshing}
        userEmail={session.user?.email ?? null}
        onSignOut={handleSignOut}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!isBackendConnected && (
          <BackendOfflineBanner
            onRetry={() => loadAllData(true)}
            retrying={refreshing}
          />
        )}

        {currentView === "dashboard" && (
          <DashboardOverview
            monitors={monitors}
            incidents={incidents}
            latestCheckResults={latestCheckResults}
            onNavigateToMonitors={() => setCurrentView("monitors")}
            onNavigateToIncidents={() => setCurrentView("incidents")}
            onRunCheck={handleRunCheck}
            checkingMap={checkingMap}
            onOpenAnalytics={(id, name) => setAnalyticsModalData({ id, name })}
          />
        )}

        {currentView === "monitors" && (
          <MonitorsPage
            monitors={monitors}
            latestCheckResults={latestCheckResults}
            checkingMap={checkingMap}
            onOpenCreateModal={() => setIsCreateModalOpen(true)}
            onRunCheck={handleRunCheck}
            onOpenAnalytics={(id, name) => setAnalyticsModalData({ id, name })}
            onDeleteMonitor={handleDeleteMonitor}
            onToggleMonitor={handleToggleMonitor}
          />
        )}

        {currentView === "incidents" && (
          <IncidentsPage
            incidents={incidents}
            alertChannels={alertChannels}
            onAddChannel={handleAddChannel}
            onDeleteChannel={handleDeleteChannel}
          />
        )}
      </main>

      {/* Global Modals */}
      <CreateMonitorModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateMonitor}
      />

      <AnalyticsModal
        monitorId={analyticsModalData?.id || null}
        monitorName={analyticsModalData?.name}
        onClose={() => setAnalyticsModalData(null)}
      />

      {/* Toast Notification Container */}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />
    </div>
  );
}

export default App;
