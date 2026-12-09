package com.example.TraceForge.controller;

import com.example.TraceForge.dto.CreateAlertChannelRequest;
import com.example.TraceForge.entity.AlertChannel;
import com.example.TraceForge.service.AlertChannelService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/alert-channels")
public class AlertChannelController {

    private final AlertChannelService alertChannelService;

    public AlertChannelController(AlertChannelService alertChannelService) {
        this.alertChannelService = alertChannelService;
    }

    @GetMapping
    public List<AlertChannel> getAllChannels() {
        return alertChannelService.findAll();
    }

    @PostMapping
    public AlertChannel createChannel(@Valid @RequestBody CreateAlertChannelRequest request) {
        return alertChannelService.create(request);
    }

    @DeleteMapping("/{id}")
    public void deleteChannel(@PathVariable UUID id) {
        alertChannelService.delete(id);
    }
}
