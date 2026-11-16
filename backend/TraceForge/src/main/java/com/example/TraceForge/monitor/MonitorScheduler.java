package com.example.TraceForge.monitor;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.logging.Logger;

@Component
public class MonitorScheduler {

    private static final Logger LOGGER = Logger.getLogger(MonitorScheduler.class.getName());

    private final MonitorRepository monitorRepository;
    private final HttpCheckService httpCheckService;

    public MonitorScheduler(MonitorRepository monitorRepository, HttpCheckService httpCheckService) {
        this.monitorRepository = monitorRepository;
        this.httpCheckService = httpCheckService;
    }

    // Runs every 30 seconds (30000 milliseconds)
    @Scheduled(fixedRate = 30000)
    public void runScheduledChecks() {
        List<Monitor> enabledMonitors = monitorRepository.findAll().stream()
                .filter(Monitor::isEnabled)
                .toList();

        if (enabledMonitors.isEmpty()) {
            return;
        }

        LOGGER.info("Running background health checks for " + enabledMonitors.size() + " active monitor(s)...");

        for (Monitor monitor : enabledMonitors) {
            try {
                httpCheckService.executeCheck(monitor);
            } catch (Exception e) {
                LOGGER.warning("Failed to execute background check for monitor " + monitor.getId() + ": " + e.getMessage());
            }
        }
    }
}