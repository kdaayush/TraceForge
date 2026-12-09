package com.example.TraceForge.dto;

import com.example.TraceForge.entity.Incident;
import java.time.Instant;
import java.util.UUID;

public record IncidentResponse(
    UUID id,
    UUID monitorId,
    String monitorName,
    String title,
    String description,
    String severity,
    String status,
    Instant startedAt,
    Instant acknowledgedAt,
    Instant resolvedAt,
    Instant createdAt
) {
    public static IncidentResponse from(Incident incident) {
        return new IncidentResponse(
            incident.getId(),
            incident.getMonitor().getId(),
            incident.getMonitor().getName(),
            incident.getTitle(),
            incident.getDescription(),
            incident.getSeverity(),
            incident.getStatus(),
            incident.getStartedAt(),
            incident.getAcknowledgedAt(),
            incident.getResolvedAt(),
            incident.getCreatedAt()
        );
    }
}
