
package com.example.TraceForge.monitor.dto;

import jakarta.validation.constraints.*;

public record CreateMonitorRequest(

    @NotBlank
    @Size(max = 100)
    String name,

    @NotBlank
    @Size(max = 2048)
    String url,

    @NotBlank
    @Pattern(regexp = "GET|HEAD|POST")
    String httpMethod,

    @NotNull
    @Min(30)
    @Max(86400)
    Integer intervalSeconds,

    @NotNull
    @Min(1000)
    @Max(60000)
    Integer timeoutMs,

    @NotNull
    @Min(100)
    @Max(599)
    Integer expectedStatusCode

) {}
