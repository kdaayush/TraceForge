package com.example.TraceForge.repository;

import com.example.TraceForge.entity.CheckResult;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.UUID;

public interface CheckResultRepository extends JpaRepository<CheckResult, UUID> {

    long countByMonitorId(UUID monitorId);

    long countByMonitorIdAndOutcome(UUID monitorId, String outcome);

    @Query("SELECT AVG(c.latencyMs) FROM CheckResult c WHERE c.monitor.id = :monitorId")
    Double getAverageLatencyByMonitorId(@Param("monitorId") UUID monitorId);
}
