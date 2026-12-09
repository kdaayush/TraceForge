package com.example.TraceForge.service;

import com.example.TraceForge.dto.MonitorAnalyticsResponse;
import com.example.TraceForge.entity.Monitor;
import com.example.TraceForge.exception.MonitorNotFoundException;
import com.example.TraceForge.repository.CheckResultRepository;
import com.example.TraceForge.repository.IncidentRepository;
import com.example.TraceForge.repository.MonitorRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class AnalyticsService {

    private final MonitorRepository monitorRepository;
    private final CheckResultRepository checkResultRepository;
    private final IncidentRepository incidentRepository;

    public AnalyticsService(MonitorRepository monitorRepository,
                            CheckResultRepository checkResultRepository,
                            IncidentRepository incidentRepository) {
        this.monitorRepository = monitorRepository;
        this.checkResultRepository = checkResultRepository;
        this.incidentRepository = incidentRepository;
    }

    @Transactional(readOnly = true)
    public MonitorAnalyticsResponse getAnalyticsForMonitor(UUID monitorId) {
        Monitor monitor = monitorRepository.findById(monitorId)
                .orElseThrow(() -> new MonitorNotFoundException(monitorId));

        long totalChecks = checkResultRepository.countByMonitorId(monitorId);
        long successfulChecks = checkResultRepository.countByMonitorIdAndOutcome(monitorId, "SUCCESS");
        long failedChecks = totalChecks - successfulChecks;

        double uptimePercentage = totalChecks > 0
                ? ((double) successfulChecks / totalChecks) * 100.0
                : 100.0;

        Double avgLatency = checkResultRepository.getAverageLatencyByMonitorId(monitorId);
        double averageLatencyMs = avgLatency != null ? avgLatency : 0.0;

        long totalIncidents = incidentRepository.countByMonitorId(monitorId);

        return new MonitorAnalyticsResponse(
            monitor.getId(),
            monitor.getName(),
            totalChecks,
            successfulChecks,
            failedChecks,
            Math.round(uptimePercentage * 100.0) / 100.0, // Rounded to 2 decimal places
            Math.round(averageLatencyMs * 100.0) / 100.0,
            totalIncidents
        );
    }
}
