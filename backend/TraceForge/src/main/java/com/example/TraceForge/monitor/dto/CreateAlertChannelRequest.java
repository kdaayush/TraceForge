package com.example.TraceForge.monitor.dto;

import jakarta.validation.constraints.NotBlank;

public record CreateAlertChannelRequest(
    @NotBlank(message = "Channel name is required")
    String channelName,

    @NotBlank(message = "Channel type is required")
    String channelType, // e.g., WEBHOOK

    @NotBlank(message = "Destination URL is required")
    String destination
) {}