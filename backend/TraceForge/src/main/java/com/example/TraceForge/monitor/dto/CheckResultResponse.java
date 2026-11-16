package com.example.TraceForge.monitor.dto;

import com.example.TraceForge.monitor.CheckResult;
import java.time.Instant;
import java.util.UUID;

public record CheckResultResponse(
    UUID id,
    UUID monitorId,
    Instant checkedAt,
    Instant completedAt,
    String outcome,
    Integer httpStatusCode,
    Long latencyMs,
    String errorType,
    String errorMessage
) {
    public static CheckResultResponse from(CheckResult result) {
        return new CheckResultResponse(
            result.getId(),
            result.getMonitor().getId(),
            result.getCheckedAt(),
            result.getCompletedAt(),
            result.getOutcome(),
            result.getHttpStatusCode(),
            result.getLatencyMs(),
            result.getErrorType(),
            result.getErrorMessage()
        );
    }
}