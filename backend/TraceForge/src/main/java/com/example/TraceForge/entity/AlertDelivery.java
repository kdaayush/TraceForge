package com.example.TraceForge.entity;

import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "alert_deliveries")
public class AlertDelivery {

    @Id
    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(name = "id", updatable = false, nullable = false, columnDefinition = "CHAR(36)")
    private UUID id = UUID.randomUUID();

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "incident_id", nullable = false)
    private Incident incident;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "alert_channel_id", nullable = false)
    private AlertChannel alertChannel;

    @Column(name = "delivery_status", nullable = false, length = 30)
    private String deliveryStatus = "PENDING"; // PENDING, SENT, FAILED

    @Column(name = "attempts", nullable = false)
    private int attempts = 0;

    @Column(name = "response_message", length = 1000)
    private String responseMessage;

    @Column(name = "sent_at")
    private Instant sentAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    protected AlertDelivery() {}

    public AlertDelivery(Incident incident, AlertChannel alertChannel, String deliveryStatus, int attempts, String responseMessage, Instant sentAt) {
        this.incident = incident;
        this.alertChannel = alertChannel;
        this.deliveryStatus = deliveryStatus;
        this.attempts = attempts;
        this.responseMessage = responseMessage;
        this.sentAt = sentAt;
    }

    // Getters
    public UUID getId() { return id; }
    public Incident getIncident() { return incident; }
    public AlertChannel getAlertChannel() { return alertChannel; }
    public String getDeliveryStatus() { return deliveryStatus; }
    public int getAttempts() { return attempts; }
    public String getResponseMessage() { return responseMessage; }
    public Instant getSentAt() { return sentAt; }
    public Instant getCreatedAt() { return createdAt; }
}
