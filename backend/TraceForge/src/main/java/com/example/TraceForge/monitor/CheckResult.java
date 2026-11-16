package com.example.TraceForge.monitor;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "check_results")
public class CheckResult {

    @Id
    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(name = "id", updatable = false, nullable = false, columnDefinition = "CHAR(36)")
    private UUID id = UUID.randomUUID();

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "monitor_id", nullable = false)
    private Monitor monitor;

    @Column(name = "checked_at", nullable = false)
    private Instant checkedAt;

    @Column(name = "completed_at")
    private Instant completedAt;

    @Column(name = "outcome", nullable = false, length = 30)
    private String outcome;

    @Column(name = "http_status_code")
    private Integer httpStatusCode;

    @Column(name = "latency_ms")
    private Long latencyMs;

    @Column(name = "error_type", length = 100)
    private String errorType;

    @Column(name = "error_message", length = 1000)
    private String errorMessage;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    protected CheckResult() {}

    public CheckResult(Monitor monitor, Instant checkedAt, Instant completedAt, String outcome,
                       Integer httpStatusCode, Long latencyMs, String errorType, String errorMessage) {
        this.monitor = monitor;
        this.checkedAt = checkedAt;
        this.completedAt = completedAt;
        this.outcome = outcome;
        this.httpStatusCode = httpStatusCode;
        this.latencyMs = latencyMs;
        this.errorType = errorType;
        this.errorMessage = errorMessage;
    }

    // Getters
    public UUID getId() { return id; }
    public Monitor getMonitor() { return monitor; }
    public Instant getCheckedAt() { return checkedAt; }
    public Instant getCompletedAt() { return completedAt; }
    public String getOutcome() { return outcome; }
    public Integer getHttpStatusCode() { return httpStatusCode; }
    public Long getLatencyMs() { return latencyMs; }
    public String getErrorType() { return errorType; }
    public String getErrorMessage() { return errorMessage; }
    public Instant getCreatedAt() { return createdAt; }
}