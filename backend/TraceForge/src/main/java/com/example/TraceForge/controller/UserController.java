package com.example.TraceForge.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
public class UserController {

    @GetMapping({"/me", "/api/v1/me", "/api/v1/auth/me"})
    public ResponseEntity<Map<String, Object>> getCurrentUser(@AuthenticationPrincipal Jwt jwt) {
        if (jwt == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Not authenticated"));
        }

        Map<String, Object> profile = new LinkedHashMap<>();
        profile.put("id", jwt.getSubject());
        profile.put("email", jwt.getClaimAsString("email"));
        profile.put("role", jwt.getClaimAsString("role"));
        return ResponseEntity.ok(profile);
    }
}
