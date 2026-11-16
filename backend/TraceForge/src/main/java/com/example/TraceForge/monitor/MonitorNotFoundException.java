package com.example.TraceForge.monitor;

import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.NOT_FOUND)
public class MonitorNotFoundException extends RuntimeException {
    public MonitorNotFoundException(UUID id) {
        super("Monitor not found with id: " + id);
    }
}