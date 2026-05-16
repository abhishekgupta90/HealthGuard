package com.healthguard.dto.response;

import com.healthguard.model.DiseaseReport;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Full response DTO for a disease report, including prediction and XP details.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ReportResponse {

    private String id;
    private String userId;
    private String name;
    private int age;
    private String location;
    private String description;
    private List<String> symptoms;
    private String waterSource;
    private String diseaseType;
    private DiseaseReport.ReportStatus status;

    // ML prediction fields
    private String riskLevel;
    private double outbreakProbability;
    private String suggestedAction;

    // Location
    private double latitude;
    private double longitude;

    private LocalDate date;
    private LocalDateTime submittedAt;

    // Gamification result
    private XpResponse xp;
    private String badgeUnlocked;
    private String missionCompleted;

    /**
     * Build a ReportResponse from a DiseaseReport entity.
     */
    public static ReportResponse fromEntity(DiseaseReport report) {
        return ReportResponse.builder()
                .id(report.getId())
                .userId(report.getUserId())
                .name(report.getName())
                .age(report.getAge())
                .location(report.getLocation())
                .description(report.getDescription())
                .symptoms(report.getSymptoms())
                .waterSource(report.getWaterSource())
                .diseaseType(report.getDiseaseType())
                .status(report.getStatus())
                .riskLevel(report.getRiskLevel())
                .outbreakProbability(report.getOutbreakProbability())
                .suggestedAction(report.getSuggestedAction())
                .latitude(report.getLatitude())
                .longitude(report.getLongitude())
                .date(report.getDate())
                .submittedAt(report.getSubmittedAt())
                .build();
    }
}
