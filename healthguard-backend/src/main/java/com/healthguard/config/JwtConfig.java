package com.healthguard.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestTemplate;

/**
 * JWT configuration bean — exposes JWT properties for injection.
 */
@Configuration
public class JwtConfig {

    @Value("${jwt.secret}")
    private String secret;

    @Value("${jwt.expiration}")
    private long expiration;

    public String getSecret() { return secret; }
    public long getExpiration() { return expiration; }

    /**
     * RestTemplate bean for calling the Flask ML microservice.
     */
    @Bean
    public RestTemplate restTemplate() {
        return new RestTemplate();
    }
}
