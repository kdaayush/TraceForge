package com.example.TraceForge.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "alert_channels")
public class AlertChannel {

    @Id
    @JdbcTypeCode(SqlTypes.CHAR)
    @Column(name = "id", updatable = false, nullable = false, columnDefinition = "CHAR(36)")
    private UUID id = UUID.randomUUID();

    @Column(name = "channel_name", nullable = false, length = 100)
    private String channelName;

    @Column(name = "channel_type", nullable = false, length = 30)
    private String channelType; // e.g., WEBHOOK, EMAIL

    @Column(name = "destination", nullable = false, length = 2048)
    private String destination;

    @Column(name = "enabled", nullable = false)
    private boolean enabled = true;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    @JsonIgnore
    @OneToMany(mappedBy = "alertChannel", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<AlertDelivery> alertDeliveries = new ArrayList<>();

    protected AlertChannel() {}

    public AlertChannel(String channelName, String channelType, String destination, boolean enabled) {
        this.channelName = channelName;
        this.channelType = channelType;
        this.destination = destination;
        this.enabled = enabled;
    }

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = Instant.now();
    }

    // Getters
    public UUID getId() { return id; }
    public String getChannelName() { return channelName; }
    public String getChannelType() { return channelType; }
    public String getDestination() { return destination; }
    public boolean isEnabled() { return enabled; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }
}
