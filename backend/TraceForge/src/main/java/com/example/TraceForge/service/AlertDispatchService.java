package com.example.TraceForge.service;

import com.example.TraceForge.entity.AlertChannel;
import com.example.TraceForge.entity.AlertDelivery;
import com.example.TraceForge.entity.Incident;
import com.example.TraceForge.repository.AlertChannelRepository;
import com.example.TraceForge.repository.AlertDeliveryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.http.HttpTimeoutException;
import java.time.Duration;
import java.time.Instant;
import java.util.List;

@Service
public class AlertDispatchService {

    private final AlertChannelRepository alertChannelRepository;
    private final AlertDeliveryRepository alertDeliveryRepository;
    private final HttpClient httpClient;

    public AlertDispatchService(AlertChannelRepository alertChannelRepository,
                                AlertDeliveryRepository alertDeliveryRepository) {
        this.alertChannelRepository = alertChannelRepository;
        this.alertDeliveryRepository = alertDeliveryRepository;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(5))
                .followRedirects(HttpClient.Redirect.NORMAL)
                .build();
    }

    @Transactional
    public void dispatchAlertsForIncident(Incident incident) {
        List<AlertChannel> activeChannels = alertChannelRepository.findByEnabledTrue();

        if (activeChannels.isEmpty()) {
            return;
        }

        // Build a structured JSON payload for the webhook
        String jsonPayload = String.format(
            "{\"event\":\"INCIDENT_OPENED\",\"incidentId\":\"%s\",\"monitorName\":\"%s\",\"title\":\"%s\",\"severity\":\"%s\",\"status\":\"%s\",\"startedAt\":\"%s\"}",
            incident.getId(),
            escapeJson(incident.getMonitor().getName()),
            escapeJson(incident.getTitle()),
            incident.getSeverity(),
            incident.getStatus(),
            incident.getStartedAt()
        );

        for (AlertChannel channel : activeChannels) {
            if (!"WEBHOOK".equalsIgnoreCase(channel.getChannelType())) {
                continue;
            }

            String deliveryStatus = "FAILED";
            String responseMessage;
            Instant sentAt = null;
            int attempts = 1;

            try {
                HttpRequest request = HttpRequest.newBuilder()
                        .uri(URI.create(channel.getDestination()))
                        .header("Content-Type", "application/json")
                        .POST(HttpRequest.BodyPublishers.ofString(jsonPayload))
                        .timeout(Duration.ofSeconds(5))
                        .build();

                HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
                int statusCode = response.statusCode();

                if (statusCode >= 200 && statusCode < 300) {
                    deliveryStatus = "SENT";
                    responseMessage = "Webhook delivered successfully. Status code: " + statusCode;
                    sentAt = Instant.now();
                } else {
                    responseMessage = "Webhook returned non-success status code: " + statusCode;
                }
            } catch (HttpTimeoutException e) {
                responseMessage = "Webhook request timed out after 5 seconds.";
            } catch (Exception e) {
                responseMessage = "Webhook delivery error: " + (e.getMessage() != null ? e.getMessage() : e.getClass().getSimpleName());
            }

            AlertDelivery delivery = new AlertDelivery(
                incident,
                channel,
                deliveryStatus,
                attempts,
                responseMessage,
                sentAt
            );

            alertDeliveryRepository.save(delivery);
        }
    }

    private String escapeJson(String value) {
        if (value == null) {
            return "";
        }
        return value
                .replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", " ")
                .replace("\r", "")
                .replace("\t", " ");
    }
}
