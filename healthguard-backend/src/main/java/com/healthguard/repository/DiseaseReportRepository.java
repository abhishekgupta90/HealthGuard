package com.healthguard.repository;

import com.healthguard.model.DiseaseReport;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;

import java.time.LocalDate;
import java.util.List;

public interface DiseaseReportRepository extends MongoRepository<DiseaseReport, String> {

    List<DiseaseReport> findByUserId(String userId);
    List<DiseaseReport> findByLocation(String location);
    List<DiseaseReport> findByStatus(DiseaseReport.ReportStatus status);
    List<DiseaseReport> findByRiskLevel(String riskLevel);
    List<DiseaseReport> findByDiseaseType(String diseaseType);
    List<DiseaseReport> findByDateBetween(LocalDate start, LocalDate end);

    @Query("{ 'location': ?0, 'date': { $gte: ?1, $lte: ?2 } }")
    List<DiseaseReport> findByLocationAndDateRange(String location, LocalDate start, LocalDate end);

    long countByStatus(DiseaseReport.ReportStatus status);
    long countByRiskLevelIn(List<String> riskLevels);

    List<DiseaseReport> findTop10ByOrderBySubmittedAtDesc();
}
