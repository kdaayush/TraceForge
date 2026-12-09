import axios from "axios";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api/v1";

  const credentials = btoa("admin:traceforge2026");

const response = await fetch("http://localhost:8080/api/v1/monitors", {
  headers: {
    "Authorization": `Basic ${credentials}`,
    "Content-Type": "application/json"
  }
});
const API_USERNAME = import.meta.env.VITE_API_USERNAME || "admin";
const API_PASSWORD = import.meta.env.VITE_API_PASSWORD || "traceforge2026";
const BASIC_AUTH_HEADER = `Basic ${btoa(`${API_USERNAME}:${API_PASSWORD}`)}`;

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
    Authorization: BASIC_AUTH_HEADER,
  },
  timeout: 10000,
});

export interface Monitor {
  id: string;
  name: string;
  url: string;
  httpMethod: string;
  intervalSeconds: number;
  timeoutMs: number;
  expectedStatusCode: number;
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateMonitorRequest {
  name: string;
  url: string;
  httpMethod: string;
  intervalSeconds: number;
  timeoutMs: number;
  expectedStatusCode: number;
}

export interface UpdateMonitorRequest {
  name: string;
  url: string;
  httpMethod: string;
  intervalSeconds: number;
  timeoutMs: number;
  expectedStatusCode: number;
}

export interface CheckResultResponse {
  id: string;
  monitorId: string;
  checkedAt: string;
  completedAt: string;
  outcome: "SUCCESS" | "FAILED" | string;
  httpStatusCode: number | null;
  latencyMs: number;
  errorType: string | null;
  errorMessage: string | null;
}

export interface MonitorAnalyticsResponse {
  monitorId: string;
  monitorName: string;
  totalChecks: number;
  successfulChecks: number;
  failedChecks: number;
  uptimePercentage: number;
  averageLatencyMs: number;
  totalIncidents: number;
}

export interface IncidentResponse {
  id: string;
  monitorId: string;
  monitorName: string;
  title: string;
  description: string;
  severity: "HIGH" | "MEDIUM" | "LOW" | string;
  status: "OPEN" | "RESOLVED" | string;
  startedAt: string;
  acknowledgedAt?: string | null;
  resolvedAt?: string | null;
  createdAt: string;
}

export interface AlertChannel {
  id: string;
  channelName: string;
  channelType: string;
  destination: string;
  enabled: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateAlertChannelRequest {
  channelName: string;
  channelType: string;
  destination: string;
}

// Monitors API
export async function getMonitors(): Promise<Monitor[]> {
  const response = await api.get<Monitor[]>("/monitors");
  return response.data;
}

export async function createMonitor(
  request: CreateMonitorRequest
): Promise<Monitor> {
  const response = await api.post<Monitor>("/monitors", request);
  return response.data;
}

export async function updateMonitor(
  id: string,
  request: UpdateMonitorRequest
): Promise<Monitor> {
  const response = await api.put<Monitor>(`/monitors/${id}`, request);
  return response.data;
}

export async function deleteMonitor(id: string): Promise<void> {
  await api.delete(`/monitors/${id}`);
}

export async function toggleMonitor(
  id: string,
  enabled: boolean
): Promise<Monitor> {
  const response = await api.patch<Monitor>(`/monitors/${id}/enabled`, {
    enabled,
  });
  return response.data;
}

export async function triggerCheck(
  id: string
): Promise<CheckResultResponse> {
  const response = await api.post<CheckResultResponse>(`/monitors/${id}/check`);
  return response.data;
}

export async function getMonitorAnalytics(
  id: string
): Promise<MonitorAnalyticsResponse> {
  const response = await api.get<MonitorAnalyticsResponse>(
    `/monitors/${id}/analytics`
  );
  return response.data;
}

// Incidents API
export async function getIncidents(): Promise<IncidentResponse[]> {
  const response = await api.get<IncidentResponse[]>("/incidents");
  return response.data;
}

// Alert Channels API
export async function getAlertChannels(): Promise<AlertChannel[]> {
  const response = await api.get<AlertChannel[]>("/alert-channels");
  return response.data;
}

export async function createAlertChannel(
  request: CreateAlertChannelRequest
): Promise<AlertChannel> {
  const response = await api.post<AlertChannel>("/alert-channels", request);
  return response.data;
}

export async function deleteAlertChannel(id: string): Promise<void> {
  await api.delete(`/alert-channels/${id}`);
}
