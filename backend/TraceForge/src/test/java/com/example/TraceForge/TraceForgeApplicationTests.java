package com.example.TraceForge;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.context.ActiveProfiles;

import static org.junit.jupiter.api.Assertions.assertNotNull;

@SpringBootTest
@ActiveProfiles("test")
class TraceForgeApplicationTests {

	@Autowired
	private JwtDecoder jwtDecoder;

	@Test
	void contextLoads() {
		assertNotNull(jwtDecoder);
	}
}
