package com.example.TraceForge.monitor;

import com.example.TraceForge.monitor.dto.CheckResultResponse;
import com.example.TraceForge.monitor.dto.CreateMonitorRequest;
import com.example.TraceForge.monitor.dto.MonitorResponse;
import com.example.TraceForge.monitor.dto.ToggleEnabledRequest;
import com.example.TraceForge.monitor.dto.UpdateMonitorRequest;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/monitors")
public class MonitorController {

    private final MonitorService monitorService;

    public MonitorController(MonitorService monitorService) {
        this.monitorService = monitorService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public MonitorResponse create(
        @Valid @RequestBody CreateMonitorRequest request
    ) {
        return monitorService.create(request);
    }

    @GetMapping("/{id}")
    public MonitorResponse findById(@PathVariable UUID id) {
        return monitorService.findById(id);
    }
    
    @GetMapping
    public List<MonitorResponse> findAll() {
        return monitorService.findAll();
    }
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable UUID id) {
        monitorService.delete(id);
    }
    @PutMapping("/{id}")
    public MonitorResponse update(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateMonitorRequest request
    ) {
        return monitorService.update(id, request);
    }
    @PatchMapping("/{id}/enabled")
    public MonitorResponse updateEnabled(
            @PathVariable UUID id,
            @Valid @RequestBody ToggleEnabledRequest request
    ) 
    {
        return monitorService.updateEnabled(id, request.enabled());
    }
    @PostMapping("/{id}/check")
    public CheckResultResponse runCheck(@PathVariable UUID id) {
        return monitorService.runCheck(id);
    }
}
