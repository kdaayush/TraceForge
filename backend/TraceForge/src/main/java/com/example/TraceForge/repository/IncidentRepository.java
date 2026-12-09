package com.example.TraceForge.repository;

import com.example.TraceForge.entity.Incident;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface IncidentRepository extends JpaRepository<Incident, UUID> {

    Optional<Incident> findByMonitorIdAndStatus(UUID monitorId, String status);

    long countByMonitorId(UUID monitorId);

    @Query("SELECT i FROM Incident i JOIN FETCH i.monitor")
    List<Incident> findAllWithMonitor();

    @Query("SELECT i FROM Incident i JOIN FETCH i.monitor WHERE i.id = :id")
    Optional<Incident> findByIdWithMonitor(@Param("id") UUID id);
}
