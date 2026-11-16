package com.example.TraceForge.monitor.dto;

import jakarta.validation.constraints.*;

public record UpdateMonitorRequest(
    @NotBlank(message = "Monitor name is required")
    @Size(max = 100)
    String name,

    @NotBlank(message = "Monitor URL is required")
    @Size(max = 2048)
    String url,

    @NotBlank(message = "HTTP method is required")
    @Pattern(regexp = "GET|HEAD|POST", message = "HTTP method must be GET, HEAD, or POST")
    String httpMethod,

    @NotNull(message = "Interval seconds is required")
    @Min(value = 30, message = "Interval must be at least 30 seconds")
    @Max(value = 86400, message = "Interval must be at most 86400 seconds")
    Integer intervalSeconds,

    @NotNull(message = "Timeout ms is required")
    @Min(value = 1000, message = "Timeout must be at least 1000 ms")
    @Max(value = 60000, message = "Timeout must be at most 60000 ms")
    Integer timeoutMs,

    @NotNull(message = "Expected status code is required")
    @Min(value = 100, message = "Status code must be at least 100")
    @Max(value = 599, message = "Invalid status code")
    Integer expectedStatusCode
) {}