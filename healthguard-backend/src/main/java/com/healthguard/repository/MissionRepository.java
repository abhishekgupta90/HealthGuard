package com.healthguard.repository;
import com.healthguard.model.Mission;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
public interface MissionRepository extends MongoRepository<Mission, String> {
    List<Mission> findByTypeAndActiveTrue(String type);
}
