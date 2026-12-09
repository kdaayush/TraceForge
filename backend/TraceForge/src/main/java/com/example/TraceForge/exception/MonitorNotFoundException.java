package com.example.TraceForge.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

import java.util.UUID;

@ResponseStatus(HttpStatus.NOT_FOUND)
public class MonitorNotFoundException extends ResourceNotFoundException {

    public MonitorNotFoundException(UUID id) {
        super("Monitor not found with id: " + id);
    }
}
