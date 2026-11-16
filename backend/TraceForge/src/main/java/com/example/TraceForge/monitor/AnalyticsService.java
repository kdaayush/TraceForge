package com.example.TraceForge.monitor;

import com.example.TraceForge.monitor.dto.MonitorAnalyticsResponse;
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
                .orElseThrow(() -> new RuntimeException("Monitor not found with id: " + monitorId));

        long totalChecks = checkResultRepository.countByMonitorId(monitorId);
        long successfulChecks = checkResultRepository.countByMonitorIdAndOutcome(monitorId, "SUCCESS");
        long failedChecks = totalChecks - successfulChecks;

        double uptimePercentage = totalChecks > 0 
                ? ((double) successfulChecks / totalChecks) * 100.0 
                : 100.0;

        Double avgLatency = checkResultRepository.getAverageLatencyByMonitorId(monitorId);
        double averageLatencyMs = avgLatency != null ? avgLatency : 0.0;

        long totalIncidents = incidentRepository.findAll().stream()
                .filter(i -> i.getMonitor().getId().equals(monitorId))
                .count();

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