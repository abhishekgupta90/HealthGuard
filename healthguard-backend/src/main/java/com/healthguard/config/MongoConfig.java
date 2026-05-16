package com.healthguard.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.data.mongodb.config.EnableMongoAuditing;
import org.springframework.data.mongodb.repository.config.EnableMongoRepositories;

/**
 * MongoDB configuration — enables auditing (@CreatedDate, @LastModifiedDate)
 * and Spring Data MongoDB repositories.
 */
@Configuration
@EnableMongoAuditing
@EnableMongoRepositories(basePackages = "com.healthguard.repository")
public class MongoConfig {
    // Spring Boot auto-configures MongoClient from application.properties.
    // This class exists to enable auditing and repository scanning explicitly.
}
