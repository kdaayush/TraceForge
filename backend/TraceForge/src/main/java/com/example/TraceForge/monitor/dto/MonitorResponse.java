package com.example.TraceForge.monitor.dto;

import com.example.TraceForge.monitor.Monitor;
import java.time.Instant;
import java.util.UUID;

public record MonitorResponse(
    UUID id,
    String name,
    String url,
    String httpMethod,
    Integer intervalSeconds,
    Integer timeoutMs,
    Integer expectedStatusCode,
    boolean enabled,
    Instant createdAt,
    Instant updatedAt
) {

    public static MonitorResponse from(Monitor monitor) {
        return new MonitorResponse(
            monitor.getId(),
            monitor.getName(),
            monitor.getUrl(),
            monitor.getHttpMethod(),
            monitor.getIntervalSeconds(),
            monitor.getTimeoutMs(),
            monitor.getExpectedStatusCode(),
            monitor.isEnabled(),
            monitor.getCreatedAt(),
            monitor.getUpdatedAt()
        );
    }
}
