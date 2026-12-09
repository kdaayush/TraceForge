package com.example.TraceForge.service;

import com.example.TraceForge.dto.CheckResultResponse;
import com.example.TraceForge.dto.CreateMonitorRequest;
import com.example.TraceForge.dto.MonitorResponse;
import com.example.TraceForge.dto.UpdateMonitorRequest;
import com.example.TraceForge.entity.CheckResult;
import com.example.TraceForge.entity.Monitor;
import com.example.TraceForge.exception.MonitorNotFoundException;
import com.example.TraceForge.repository.MonitorRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.URI;
import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class MonitorService {

    private final MonitorRepository monitorRepository;
    private final HttpCheckService httpCheckService;

    public MonitorService(MonitorRepository monitorRepository, HttpCheckService httpCheckService) {
        this.monitorRepository = monitorRepository;
        this.httpCheckService = httpCheckService;
    }

    public MonitorResponse create(CreateMonitorRequest request) {
        validateUrl(request.url());

        Monitor monitor = new Monitor(
            request.name().trim(),
            request.url().trim(),
            request.httpMethod(),
            request.intervalSeconds(),
            request.timeoutMs(),
            request.expectedStatusCode()
        );

        Monitor saved = monitorRepository.save(monitor);
        return MonitorResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public MonitorResponse findById(UUID id) {
        Monitor monitor = monitorRepository.findById(id)
            .orElseThrow(() -> new MonitorNotFoundException(id));
        return MonitorResponse.from(monitor);
    }

    public CheckResultResponse runCheck(UUID id) {
        Monitor monitor = monitorRepository.findById(id)
                .orElseThrow(() -> new MonitorNotFoundException(id));

        CheckResult result = httpCheckService.executeCheck(monitor);
        return CheckResultResponse.from(result);
    }

    @Transactional(readOnly = true)
    public List<MonitorResponse> findAll() {
        return monitorRepository.findAllByOrderByCreatedAtDesc()
            .stream()
            .map(MonitorResponse::from)
            .toList();
    }

    public void delete(UUID id) {
        if (!monitorRepository.existsById(id)) {
            throw new MonitorNotFoundException(id);
        }
        monitorRepository.deleteById(id);
    }

    public MonitorResponse update(UUID id, UpdateMonitorRequest request) {
        validateUrl(request.url());

        Monitor monitor = monitorRepository.findById(id)
                .orElseThrow(() -> new MonitorNotFoundException(id));

        monitor.setName(request.name().trim());
        monitor.setUrl(request.url().trim());
        monitor.setHttpMethod(request.httpMethod());
        monitor.setIntervalSeconds(request.intervalSeconds());
        monitor.setTimeoutMs(request.timeoutMs());
        monitor.setExpectedStatusCode(request.expectedStatusCode());

        Monitor updated = monitorRepository.save(monitor);
        return MonitorResponse.from(updated);
    }

    public MonitorResponse updateEnabled(UUID id, boolean enabled) {
        Monitor monitor = monitorRepository.findById(id)
                .orElseThrow(() -> new MonitorNotFoundException(id));

        monitor.setEnabled(enabled);
        Monitor updated = monitorRepository.save(monitor);
        return MonitorResponse.from(updated);
    }

    private void validateUrl(String value) {
        URI uri;
        try {
            uri = URI.create(value.trim());
        } catch (IllegalArgumentException ex) {
            throw new IllegalArgumentException("Invalid monitor URL");
        }

        boolean validScheme =
            "http".equalsIgnoreCase(uri.getScheme())
            || "https".equalsIgnoreCase(uri.getScheme());

        if (!validScheme
                || uri.getHost() == null
                || uri.getUserInfo() != null) {
            throw new IllegalArgumentException(
                "A valid HTTP or HTTPS URL is required"
            );
        }
    }
}
