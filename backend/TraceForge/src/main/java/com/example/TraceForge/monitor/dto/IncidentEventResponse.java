package com.example.TraceForge.monitor.dto;

import com.example.TraceForge.monitor.IncidentEvent;
import java.time.Instant;
import java.util.UUID;

public record IncidentEventResponse(
    UUID id,
    UUID incidentId,
    String eventType,
    String message,
    Instant createdAt
) {
    public static IncidentEventResponse from(IncidentEvent event) {
        return new IncidentEventResponse(
            event.getId(),
            event.getIncident().getId(),
            event.getEventType(),
            event.getMessage(),
            event.getCreatedAt()
        );
    }
}