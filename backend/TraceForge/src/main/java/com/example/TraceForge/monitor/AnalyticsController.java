package com.example.TraceForge.monitor;

import com.example.TraceForge.monitor.dto.MonitorAnalyticsResponse;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/monitors")
@CrossOrigin(origins = "*")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/{id}/analytics")
    public MonitorAnalyticsResponse getMonitorAnalytics(@PathVariable UUID id) {
        return analyticsService.getAnalyticsForMonitor(id);
    }
}