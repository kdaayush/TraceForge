package com.example.TraceForge.config;

import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.JWSHeader;
import com.nimbusds.jose.crypto.ECDSASigner;
import com.nimbusds.jose.jwk.Curve;
import com.nimbusds.jose.jwk.ECKey;
import com.nimbusds.jose.jwk.JWKSet;
import com.nimbusds.jose.jwk.KeyUse;
import com.nimbusds.jose.jwk.gen.ECKeyGenerator;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.SignedJWT;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.boot.test.context.runner.ApplicationContextRunner;
import org.springframework.core.io.DefaultResourceLoader;
import org.springframework.security.oauth2.jwt.BadJwtException;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtValidationException;

import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.Date;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;

class SecurityConfigTest {

    private static final String ISSUER_URI = "https://tbatloqjgvgoymwmnyph.supabase.co/auth/v1";
    private static final String KEY_ID = "89f5d9a8-d48a-4d89-a22a-15b78b05bf4e";

    private final SecurityConfig securityConfig = new SecurityConfig();
    private final DefaultResourceLoader resourceLoader = new DefaultResourceLoader();

    @Test
    void classpathJwksLoadsRealSupabaseKeyAndRejectsUntrustedSignature() throws Exception {
        JwtDecoder decoder = securityConfig.jwtDecoder(
                resourceLoader,
                ISSUER_URI,
                "classpath:supabase-jwks.json",
                "legacy-hs256-secret-should-not-intercept"
        );

        ECKey untrustedKey = new ECKeyGenerator(Curve.P_256)
                .keyID(KEY_ID)
                .keyUse(KeyUse.SIGNATURE)
                .algorithm(JWSAlgorithm.ES256)
                .generate();
        String untrustedToken = signEs256Token(untrustedKey, ISSUER_URI, "user-123");

        BadJwtException ex = assertThrows(BadJwtException.class, () -> decoder.decode(untrustedToken));
        org.junit.jupiter.api.Assertions.assertTrue(
                ex.getMessage().contains("Invalid signature"),
                "Expected signature verification attempt against classpath key, got: " + ex.getMessage()
        );
    }

    @Test
    void placeholderFileJwksLoadsCleanlyAndFailsClosed(@TempDir Path tempDir) throws Exception {
        Path placeholderPath = tempDir.resolve("placeholder-jwks.json");
        Files.writeString(placeholderPath, """
                {
                  "keys": [
                    {
                      "kty": "EC",
                      "crv": "P-256",
                      "alg": "ES256",
                      "use": "sig",
                      "kid": "89f5d9a8-d48a-4d89-a22a-15b78b05bf4e",
                      "x": "REPLACE_WITH_X_COORDINATE",
                      "y": "REPLACE_WITH_Y_COORDINATE"
                    }
                  ]
                }
                """);

        JwtDecoder decoder = securityConfig.jwtDecoder(
                resourceLoader,
                ISSUER_URI,
                placeholderPath.toUri().toString(),
                "legacy-hs256-secret-should-not-intercept"
        );

        assertThrows(BadJwtException.class, () -> decoder.decode("eyJhbGciOiJFUzI1NiJ9.e30.sig"));
    }

    @Test
    void decodesValidEs256TokenFromFileJwksAndRejectsWrongIssuer(@TempDir Path tempDir) throws Exception {
        ECKey ecKey = new ECKeyGenerator(Curve.P_256)
                .keyID(KEY_ID)
                .keyUse(KeyUse.SIGNATURE)
                .algorithm(JWSAlgorithm.ES256)
                .generate();

        Path jwksPath = tempDir.resolve("supabase-jwks.json");
        Files.writeString(jwksPath, new JWKSet(ecKey.toPublicJWK()).toString());

        JwtDecoder decoder = securityConfig.jwtDecoder(
                resourceLoader,
                ISSUER_URI,
                jwksPath.toUri().toString(),
                "legacy-hs256-secret-should-be-ignored"
        );

        String validToken = signEs256Token(ecKey, ISSUER_URI, "user-123");
        Jwt decoded = decoder.decode(validToken);
        assertEquals("user-123", decoded.getSubject());
        assertEquals(ISSUER_URI, decoded.getIssuer().toString());

        String wrongIssuerToken = signEs256Token(ecKey, "https://wrong.supabase.co/auth/v1", "user-123");
        assertThrows(JwtValidationException.class, () -> decoder.decode(wrongIssuerToken));
    }

    @Test
    void supportsHttpsJwkSetUriWithoutEagerNetworkCall() {
        JwtDecoder decoder = securityConfig.jwtDecoder(
                resourceLoader,
                ISSUER_URI,
                ISSUER_URI + "/.well-known/jwks.json",
                ""
        );

        assertNotNull(decoder);
    }

    @Test
    void springContextRegistersPrimaryJwtDecoderBean() {
        new ApplicationContextRunner()
                .withUserConfiguration(SecurityConfig.class, CorsConfig.class)
                .withPropertyValues(
                        "spring.security.oauth2.resourceserver.jwt.issuer-uri=" + ISSUER_URI,
                        "spring.security.oauth2.resourceserver.jwt.jwk-set-uri=classpath:supabase-jwks.json",
                        "cors.allowed-origin-patterns=https://traceforge.example.com, https://*.vercel.app"
                )
                .run(context -> {
                    assertNotNull(context.getBean(JwtDecoder.class));
                    var corsSource = context.getBean(org.springframework.web.cors.UrlBasedCorsConfigurationSource.class);
                    var corsConfig = corsSource.getCorsConfigurations().get("/**");
                    assertNotNull(corsConfig);
                    assertEquals(
                            java.util.List.of("https://traceforge.example.com", "https://*.vercel.app"),
                            corsConfig.getAllowedOriginPatterns()
                    );
                });
    }

    private String signEs256Token(ECKey ecKey, String issuer, String subject) throws Exception {
        Instant now = Instant.now();
        JWTClaimsSet claims = new JWTClaimsSet.Builder()
                .subject(subject)
                .issuer(issuer)
                .issueTime(Date.from(now))
                .expirationTime(Date.from(now.plusSeconds(300)))
                .build();

        SignedJWT signedJwt = new SignedJWT(
                new JWSHeader.Builder(JWSAlgorithm.ES256).keyID(ecKey.getKeyID()).build(),
                claims
        );
        signedJwt.sign(new ECDSASigner(ecKey));
        return signedJwt.serialize();
    }
}
