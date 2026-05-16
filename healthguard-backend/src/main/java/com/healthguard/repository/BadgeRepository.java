package com.healthguard.repository;
import com.healthguard.model.Badge;
import org.springframework.data.mongodb.repository.MongoRepository;
public interface BadgeRepository extends MongoRepository<Badge, String> {}
