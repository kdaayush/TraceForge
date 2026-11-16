package com.example.TraceForge.monitor.dto;

import jakarta.validation.constraints.NotNull;

public record ToggleEnabledRequest(
    @NotNull(message = "Enabled state is required")
    Boolean enabled
) {}