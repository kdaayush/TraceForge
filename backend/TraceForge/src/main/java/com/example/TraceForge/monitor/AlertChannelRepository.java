package com.example.TraceForge.monitor;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface AlertChannelRepository extends JpaRepository<AlertChannel, UUID> {
    List<AlertChannel> findByEnabledTrue();
}