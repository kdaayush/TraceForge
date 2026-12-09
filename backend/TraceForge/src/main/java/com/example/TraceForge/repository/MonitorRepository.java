package com.example.TraceForge.repository;

import com.example.TraceForge.entity.Monitor;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface MonitorRepository extends JpaRepository<Monitor, UUID> {

    List<Monitor> findAllByOrderByCreatedAtDesc();

    List<Monitor> findByEnabledTrue();
}
