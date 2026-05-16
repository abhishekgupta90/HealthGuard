package com.healthguard.repository;
import com.healthguard.model.Reward;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
public interface RewardRepository extends MongoRepository<Reward, String> {
    List<Reward> findByActiveTrue();
}
