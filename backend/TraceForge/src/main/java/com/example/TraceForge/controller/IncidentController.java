package com.example.TraceForge.controller;

import com.example.TraceForge.dto.IncidentResponse;
import com.example.TraceForge.service.IncidentService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/incidents")
public class IncidentController {

    private final IncidentService incidentService;

    public IncidentController(IncidentService incidentService) {
        this.incidentService = incidentService;
    }

    @GetMapping
    public List<IncidentResponse> getAllIncidents() {
        return incidentService.findAll();
    }

    @GetMapping("/{id}")
    public IncidentResponse getIncidentById(@PathVariable UUID id) {
        return incidentService.findById(id);
    }
}
