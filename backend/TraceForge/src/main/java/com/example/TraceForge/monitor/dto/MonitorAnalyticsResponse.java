package com.example.TraceForge.monitor.dto;

import java.util.UUID;

public record MonitorAnalyticsResponse(
    UUID monitorId,
    String monitorName,
    long totalChecks,
    long successfulChecks,
    long failedChecks,
    double uptimePercentage,
    double averageLatencyMs,
    long totalIncidents
) {}