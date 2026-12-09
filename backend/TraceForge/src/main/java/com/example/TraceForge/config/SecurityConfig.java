package com.example.TraceForge.config;

import com.nimbusds.jose.jwk.JWKSet;
import com.nimbusds.jose.jwk.source.ImmutableJWKSet;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;
import org.springframework.core.io.Resource;
import org.springframework.core.io.ResourceLoader;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jose.jws.SignatureAlgorithm;
import org.springframework.security.oauth2.jwt.BadJwtException;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.security.web.SecurityFilterChain;

import javax.crypto.spec.SecretKeySpec;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.text.ParseException;
import java.util.function.Consumer;
import java.util.Set;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private static final Logger log = LoggerFactory.getLogger(SecurityConfig.class);
    private static final String PLACEHOLDER_MARKER = "REPLACE_WITH_";

    private boolean isConfigured(String value) {
        return value != null && !value.isBlank() && !value.contains("<");
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http,
            @Value("${spring.security.oauth2.resourceserver.jwt.issuer-uri:${supabase.jwt.issuer-uri:}}") String issuerUri,
            @Value("${spring.security.oauth2.resourceserver.jwt.jwk-set-uri:}") String explicitJwkSetUri,
            @Value("${supabase.jwt.secret:}") String jwtSecret
    ) throws Exception {
        boolean jwtAuthEnabled = isConfigured(issuerUri) || isConfigured(explicitJwkSetUri) || isConfigured(jwtSecret);

        http
            .csrf(csrf -> csrf.disable())
            .cors(Customizer.withDefaults());

        if (jwtAuthEnabled) {
            http
                .authorizeHttpRequests(auth -> auth
                    .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                    .requestMatchers("/api/v1/public/**").permitAll()
                    .anyRequest().authenticated()
                )
                .oauth2ResourceServer(oauth2 -> oauth2.jwt(Customizer.withDefaults()));
        } else {
            http
                .authorizeHttpRequests(auth -> auth
                    .anyRequest().permitAll()
                );
        }

        return http.build();
    }

    @Bean
    @Primary
    public JwtDecoder jwtDecoder(
            ResourceLoader resourceLoader,
            @Value("${spring.security.oauth2.resourceserver.jwt.issuer-uri:${supabase.jwt.issuer-uri:}}") String issuerUri,
            @Value("${spring.security.oauth2.resourceserver.jwt.jwk-set-uri:}") String explicitJwkSetUri,
            @Value("${supabase.jwt.secret:}") String jwtSecret
    ) {
        if (isConfigured(issuerUri) || isConfigured(explicitJwkSetUri)) {
            String normalizedIssuer = isConfigured(issuerUri)
                    ? normalizeIssuer(issuerUri.trim())
                    : null;
            String jwkSetUri = isConfigured(explicitJwkSetUri)
                    ? explicitJwkSetUri.trim()
                    : normalizedIssuer + "/.well-known/jwks.json";

            Consumer<Set<SignatureAlgorithm>> supportedAlgorithms = algorithms -> {
                algorithms.add(SignatureAlgorithm.ES256);
                algorithms.add(SignatureAlgorithm.RS256);
            };

            NimbusJwtDecoder decoder;
            if (isResourceLocation(jwkSetUri)) {
                String jwksJson = readResourceText(resourceLoader, jwkSetUri);
                if (jwksJson.contains(PLACEHOLDER_MARKER)) {
                    log.warn("Placeholder JWKS detected in {}. Replace x and y with your Supabase JWT public key coordinates.", jwkSetUri);
                    return token -> {
                        throw new BadJwtException("Supabase JWKS placeholder in " + jwkSetUri + " has not been replaced with real EC coordinates");
                    };
                }
                JWKSet jwkSet = parseJwkSet(jwkSetUri, jwksJson);
                decoder = NimbusJwtDecoder.withJwkSource(new ImmutableJWKSet<>(jwkSet))
                        .jwsAlgorithms(supportedAlgorithms)
                        .build();
            } else {
                decoder = NimbusJwtDecoder.withJwkSetUri(jwkSetUri)
                        .jwsAlgorithms(supportedAlgorithms)
                        .build();
            }

            if (normalizedIssuer != null) {
                decoder.setJwtValidator(JwtValidators.createDefaultWithIssuer(normalizedIssuer));
            }
            return decoder;
        }

        if (isConfigured(jwtSecret)) {
            SecretKeySpec secretKey = new SecretKeySpec(
                    jwtSecret.getBytes(StandardCharsets.UTF_8),
                    "HmacSHA256"
            );
            return NimbusJwtDecoder.withSecretKey(secretKey)
                    .macAlgorithm(MacAlgorithm.HS256)
                    .build();
        }

        return token -> {
            throw new BadJwtException("Supabase JWT issuer-uri or secret is not configured");
        };
    }

    private String normalizeIssuer(String issuerUri) {
        return issuerUri.endsWith("/")
                ? issuerUri.substring(0, issuerUri.length() - 1)
                : issuerUri;
    }

    private boolean isResourceLocation(String location) {
        return location.startsWith("classpath:") || location.startsWith("file:");
    }

    private String readResourceText(ResourceLoader resourceLoader, String location) {
        Resource resource = resourceLoader.getResource(location);
        if (!resource.exists()) {
            throw new IllegalStateException("JWK Set resource not found: " + location);
        }
        try (InputStream inputStream = resource.getInputStream()) {
            return new String(inputStream.readAllBytes(), StandardCharsets.UTF_8);
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to read JWK Set resource: " + location, ex);
        }
    }

    private JWKSet parseJwkSet(String location, String jwksJson) {
        try {
            return JWKSet.parse(jwksJson);
        } catch (ParseException ex) {
            throw new IllegalStateException("Failed to parse JWK Set from resource: " + location, ex);
        }
    }
}