package com.example.TraceForge.repository;

import com.example.TraceForge.entity.AlertChannel;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface AlertChannelRepository extends JpaRepository<AlertChannel, UUID> {
    List<AlertChannel> findByEnabledTrue();
}
