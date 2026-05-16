package com.healthguard;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.mongodb.config.EnableMongoAuditing;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * HealthGuard — Smart Community Health Monitoring and Early Warning System
 * for Water-Borne Diseases with Gamification Rewards System.
 *
 * @version 1.0.0
 * @domain healthguard.in
 */
@SpringBootApplication
@EnableAsync
@EnableScheduling
@EnableMongoAuditing
public class HealthGuardApplication {

    public static void main(String[] args) {
        SpringApplication.run(HealthGuardApplication.class, args);
        System.out.println("""
                ╔══════════════════════════════════════════════════╗
                ║        HealthGuard v1.0.0 — STARTED              ║
                ║  Protecting Communities, One Report at a Time    ║
                ║  Swagger UI → http://localhost:8080/swagger-ui.html ║
                ╚══════════════════════════════════════════════════╝
                """);
    }
}
