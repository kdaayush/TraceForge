package com.example.TraceForge.repository;

import com.example.TraceForge.entity.IncidentEvent;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.UUID;

public interface IncidentEventRepository extends JpaRepository<IncidentEvent, UUID> {
}
