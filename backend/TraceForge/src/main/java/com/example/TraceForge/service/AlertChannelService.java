package com.example.TraceForge.service;

import com.example.TraceForge.dto.CreateAlertChannelRequest;
import com.example.TraceForge.entity.AlertChannel;
import com.example.TraceForge.exception.ResourceNotFoundException;
import com.example.TraceForge.repository.AlertChannelRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@Transactional
public class AlertChannelService {

    private final AlertChannelRepository alertChannelRepository;

    public AlertChannelService(AlertChannelRepository alertChannelRepository) {
        this.alertChannelRepository = alertChannelRepository;
    }

    @Transactional(readOnly = true)
    public List<AlertChannel> findAll() {
        return alertChannelRepository.findAll();
    }

    public AlertChannel create(CreateAlertChannelRequest request) {
        AlertChannel channel = new AlertChannel(
            request.channelName().trim(),
            request.channelType().trim(),
            request.destination().trim(),
            true
        );
        return alertChannelRepository.save(channel);
    }

    public void delete(UUID id) {
        if (!alertChannelRepository.existsById(id)) {
            throw new ResourceNotFoundException("Alert channel not found with id: " + id);
        }
        alertChannelRepository.deleteById(id);
    }
}
