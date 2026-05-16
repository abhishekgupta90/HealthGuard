package com.healthguard.repository;

import com.healthguard.model.WaterQuality;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface WaterQualityRepository extends MongoRepository<WaterQuality, String> {
    List<WaterQuality> findByLocation(String location);
    List<WaterQuality> findByLoggedBy(String userId);
    long countByLoggedBy(String userId);
}
