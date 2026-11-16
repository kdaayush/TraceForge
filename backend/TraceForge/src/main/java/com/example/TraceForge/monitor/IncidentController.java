package com.example.TraceForge.monitor;

import com.example.TraceForge.monitor.dto.IncidentEventResponse;
import com.example.TraceForge.monitor.dto.IncidentResponse;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/incidents")
@CrossOrigin(origins = "*")
public class IncidentController {

    private final IncidentRepository incidentRepository;
    private final IncidentEventRepository incidentEventRepository;

    public IncidentController(IncidentRepository incidentRepository, IncidentEventRepository incidentEventRepository) {
        this.incidentRepository = incidentRepository;
        this.incidentEventRepository = incidentEventRepository;
    }

    @GetMapping
    public List<IncidentResponse> getAllIncidents() {
        return incidentRepository.findAllWithMonitor().stream()
                .map(IncidentResponse::from)
                .toList();
    }

    @GetMapping("/{id}")
    public IncidentResponse getIncidentById(@PathVariable UUID id) {
        return incidentRepository.findByIdWithMonitor(id)
                .map(IncidentResponse::from)
                .orElseThrow(() -> new RuntimeException("Incident not found with id: " + id));
    }
}
