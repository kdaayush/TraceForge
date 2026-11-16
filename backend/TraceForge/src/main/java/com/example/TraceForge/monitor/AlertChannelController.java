package com.example.TraceForge.monitor;

import com.example.TraceForge.monitor.dto.CreateAlertChannelRequest;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/alert-channels")
@CrossOrigin(origins = "*")
public class AlertChannelController {

    private final AlertChannelRepository alertChannelRepository;

    public AlertChannelController(AlertChannelRepository alertChannelRepository) {
        this.alertChannelRepository = alertChannelRepository;
    }

    @GetMapping
    public List<AlertChannel> getAllChannels() {
        return alertChannelRepository.findAll();
    }

    @PostMapping
    public AlertChannel createChannel(@Valid @RequestBody CreateAlertChannelRequest request) {
        AlertChannel channel = new AlertChannel(
            request.channelName().trim(),
            request.channelType().trim(),
            request.destination().trim(),
            true
        );
        return alertChannelRepository.save(channel);
    }

    @DeleteMapping("/{id}")
    public void deleteChannel(@PathVariable UUID id) {
        if (!alertChannelRepository.existsById(id)) {
            throw new RuntimeException("Alert channel not found with id: " + id);
        }
        alertChannelRepository.deleteById(id);
    }
}