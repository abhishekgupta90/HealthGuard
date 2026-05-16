package com.healthguard.repository;
import com.healthguard.model.Alert;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.time.LocalDateTime;
import java.util.List;
public interface AlertRepository extends MongoRepository<Alert, String> {
    List<Alert> findByLocation(String location);
    List<Alert> findByTimestampBetween(LocalDateTime start, LocalDateTime end);
    long countByTimestampBetween(LocalDateTime start, LocalDateTime end);
}
