package com.example.TraceForge.monitor;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;

public interface IncidentEventRepository extends JpaRepository<IncidentEvent, UUID> {
}