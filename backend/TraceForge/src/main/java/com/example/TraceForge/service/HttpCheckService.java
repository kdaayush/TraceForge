package com.example.TraceForge.service;

import com.example.TraceForge.entity.CheckResult;
import com.example.TraceForge.entity.Monitor;
import com.example.TraceForge.repository.CheckResultRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.http.HttpTimeoutException;
import java.time.Duration;
import java.time.Instant;

@Service
public class HttpCheckService {

    private final CheckResultRepository checkResultRepository;
    private final IncidentService incidentService;
    private final HttpClient httpClient;

    public HttpCheckService(CheckResultRepository checkResultRepository, IncidentService incidentService) {
        this.checkResultRepository = checkResultRepository;
        this.incidentService = incidentService;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .followRedirects(HttpClient.Redirect.NORMAL)
                .build();
    }

    @Transactional
    public CheckResult executeCheck(Monitor monitor) {
        Instant checkedAt = Instant.now();

        int statusCode = 0;
        String outcome = "FAILED";
        String errorType = null;
        String errorMessage = null;
        long latencyMs = 0;
        Instant completedAt;

        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(monitor.getUrl()))
                    .method(monitor.getHttpMethod(), HttpRequest.BodyPublishers.noBody())
                    .timeout(Duration.ofMillis(monitor.getTimeoutMs()))
                    .build();

            long startTime = System.currentTimeMillis();
            HttpResponse<Void> response = httpClient.send(request, HttpResponse.BodyHandlers.discarding());
            long endTime = System.currentTimeMillis();

            completedAt = Instant.now();
            latencyMs = endTime - startTime;
            statusCode = response.statusCode();

            if (statusCode == monitor.getExpectedStatusCode()) {
                outcome = "SUCCESS";
            } else {
                outcome = "FAILED";
                errorMessage = "Expected status " + monitor.getExpectedStatusCode() + ", but received " + statusCode;
            }
        } catch (HttpTimeoutException e) {
            completedAt = Instant.now();
            latencyMs = monitor.getTimeoutMs();
            outcome = "TIMEOUT";
            errorType = "HttpTimeoutException";
            errorMessage = "Request timed out after " + monitor.getTimeoutMs() + "ms";
        } catch (Exception e) {
            completedAt = Instant.now();
            outcome = "ERROR";
            errorType = e.getClass().getSimpleName();
            errorMessage = e.getMessage() != null ? e.getMessage() : "Unknown connection error";
        }

        CheckResult result = new CheckResult(
                monitor,
                checkedAt,
                completedAt,
                outcome,
                statusCode > 0 ? statusCode : null,
                latencyMs,
                errorType,
                errorMessage
        );

        CheckResult savedResult = checkResultRepository.save(result);

        // Evaluate whether this triggers or resolves an incident
        incidentService.evaluateCheckResult(monitor, savedResult);

        return savedResult;
    }
}
