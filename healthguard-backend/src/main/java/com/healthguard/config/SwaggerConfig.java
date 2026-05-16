package com.healthguard.config;

import io.swagger.v3.oas.models.*;
import io.swagger.v3.oas.models.info.*;
import io.swagger.v3.oas.models.security.*;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SwaggerConfig {

    @Bean
    public OpenAPI healthGuardOpenAPI() {
        return new OpenAPI()
            .info(new Info()
                .title("HealthGuard API")
                .description("Smart Community Health Monitoring and Early Warning System — healthguard.in")
                .version("1.0.0")
                .contact(new Contact()
                    .name("HealthGuard Team")
                    .url("https://healthguard.in")
                    .email("support@healthguard.in"))
                .license(new License().name("MIT")))
            .addSecurityItem(new SecurityRequirement().addList("Bearer Auth"))
            .components(new Components()
                .addSecuritySchemes("Bearer Auth", new SecurityScheme()
                    .name("Bearer Auth")
                    .type(SecurityScheme.Type.HTTP)
                    .scheme("bearer")
                    .bearerFormat("JWT")));
    }
}
