package com.example.TraceForge.controller;

import com.example.TraceForge.dto.MonitorAnalyticsResponse;
import com.example.TraceForge.service.AnalyticsService;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/monitors")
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
