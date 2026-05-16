package com.healthguard.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Document(collection = "disease_reports")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DiseaseReport {

    @Id
    private String id;

    private String userId;
    private String name;
    private int age;
    private String location;
    private String description;

    private List<String> symptoms;
    private String waterSource;
    private String diseaseType;

    @Builder.Default
    private ReportStatus status = ReportStatus.PENDING;

    private String riskLevel;
    private double outbreakProbability;
    private String suggestedAction;

    private double latitude;
    private double longitude;

    private LocalDate date;
    private LocalDateTime submittedAt;

    public enum ReportStatus {
        PENDING, VERIFIED, RESOLVED
    }

    public enum Symptom {
        DIARRHEA, VOMITING, CHOLERA, TYPHOID, DYSENTERY, JAUNDICE, NAUSEA
    }

    public enum WaterSource {
        MUNICIPAL_TAP, BOREWELL, RIVER, POND, RAINWATER, PACKAGED_WATER
    }
}
