package com.healthguard.repository;
import com.healthguard.model.UserGameProfile;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Optional;
public interface UserGameProfileRepository extends MongoRepository<UserGameProfile, String> {
    Optional<UserGameProfile> findByUserId(String userId);
    List<UserGameProfile> findTop10ByOrderByTotalXPDesc();
    List<UserGameProfile> findTop10ByOrderByWeeklyXPDesc();
    List<UserGameProfile> findByUserIdIn(List<String> userIds);
}
