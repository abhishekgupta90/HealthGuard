package com.healthguard.repository;
import com.healthguard.model.Quiz;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.time.LocalDate;
import java.util.Optional;
public interface QuizRepository extends MongoRepository<Quiz, String> {
    Optional<Quiz> findByDate(LocalDate date);
}
