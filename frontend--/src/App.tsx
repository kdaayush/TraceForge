import { useEffect, useState, useCallback } from "react";
import { Navbar } from "./components/Navbar";
import { BackendOfflineBanner } from "./components/BackendOfflineBanner";
import { ToastContainer } from "./components/ToastContainer";
import type { ToastMessage } from "./components/ToastContainer";
import { DashboardOverview } from "./components/DashboardOverview";
import { MonitorsPage } from "./components/MonitorsPage";
import { IncidentsPage } from "./components/IncidentsPage";
import { CreateMonitorModal } from "./components/CreateMonitorModal";
import { AnalyticsModal } from "./components/AnalyticsModal";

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

  // Fetch all core system data
  const loadAllData = useCallback(async (showToast = false) => {
    try {
      setRefreshing(true);
      const [monitorsData, incidentsData, channelsData] = await Promise.all([
        getMonitors().catch(() => null),
        getIncidents().catch(() => null),
        getAlertChannels().catch(() => null),
      ]);

      if (monitorsData === null && incidentsData === null && channelsData === null) {
        setIsBackendConnected(false);
        return;
      }

      setIsBackendConnected(true);
      if (monitorsData) setMonitors(monitorsData);
      if (incidentsData) setIncidents(incidentsData);
      if (channelsData) setAlertChannels(channelsData);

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
  }, []);

  // Initial fetch and 30s background poll
  useEffect(() => {
    loadAllData();
    const interval = setInterval(() => {
      loadAllData();
    }, 30000);
    return () => clearInterval(interval);
  }, [loadAllData]);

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
