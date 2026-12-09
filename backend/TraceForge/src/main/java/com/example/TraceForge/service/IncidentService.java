package com.example.TraceForge.service;

import com.example.TraceForge.dto.IncidentResponse;
import com.example.TraceForge.entity.CheckResult;
import com.example.TraceForge.entity.Incident;
import com.example.TraceForge.entity.IncidentEvent;
import com.example.TraceForge.entity.Monitor;
import com.example.TraceForge.exception.ResourceNotFoundException;
import com.example.TraceForge.repository.IncidentEventRepository;
import com.example.TraceForge.repository.IncidentRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class IncidentService {

    private final IncidentRepository incidentRepository;
    private final IncidentEventRepository incidentEventRepository;
    private final AlertDispatchService alertDispatchService;

    public IncidentService(IncidentRepository incidentRepository,
                           IncidentEventRepository incidentEventRepository,
                           AlertDispatchService alertDispatchService) {
        this.incidentRepository = incidentRepository;
        this.incidentEventRepository = incidentEventRepository;
        this.alertDispatchService = alertDispatchService;
    }

    @Transactional(readOnly = true)
    public List<IncidentResponse> findAll() {
        return incidentRepository.findAllWithMonitor().stream()
                .map(IncidentResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public IncidentResponse findById(UUID id) {
        return incidentRepository.findByIdWithMonitor(id)
                .map(IncidentResponse::from)
                .orElseThrow(() -> new ResourceNotFoundException("Incident not found with id: " + id));
    }

    @Transactional
    public void evaluateCheckResult(Monitor monitor, CheckResult checkResult) {
        boolean isFailure = !"SUCCESS".equals(checkResult.getOutcome());
        Optional<Incident> openIncidentOpt = incidentRepository.findByMonitorIdAndStatus(monitor.getId(), "OPEN");

        if (isFailure) {
            // If failure and no open incident exists, create one
            if (openIncidentOpt.isEmpty()) {
                String title = "Monitor [" + monitor.getName() + "] is failing";
                String description = checkResult.getErrorMessage() != null
                    ? checkResult.getErrorMessage()
                    : "Check outcome resulted in " + checkResult.getOutcome();

                Incident incident = new Incident(
                    monitor,
                    title,
                    description,
                    "HIGH",
                    checkResult.getCheckedAt()
                );
                Incident savedIncident = incidentRepository.save(incident);

                // Log audit event
                IncidentEvent event = new IncidentEvent(
                    savedIncident,
                    "INCIDENT_OPENED",
                    "Incident triggered by check failure: " + checkResult.getOutcome()
                );
                incidentEventRepository.save(event);

                // Dispatch notifications to active alert channels
                alertDispatchService.dispatchAlertsForIncident(savedIncident);
            }
        } else {
            // If successful and an open incident exists, resolve it
            if (openIncidentOpt.isPresent()) {
                Incident incident = openIncidentOpt.get();
                incident.resolve(checkResult.getCheckedAt());
                incidentRepository.save(incident);

                // Log audit event
                IncidentEvent event = new IncidentEvent(
                    incident,
                    "INCIDENT_RESOLVED",
                    "Incident resolved automatically following successful health check."
                );
                incidentEventRepository.save(event);
            }
        }
    }
}
