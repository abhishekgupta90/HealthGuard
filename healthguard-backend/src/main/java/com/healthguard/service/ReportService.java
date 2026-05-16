package com.healthguard.service;

import com.healthguard.dto.request.ReportRequest;
import com.healthguard.exception.ResourceNotFoundException;
import com.healthguard.model.DiseaseReport;
import com.healthguard.repository.*;
import com.healthguard.util.XpHelper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Disease report management — submit, verify, resolve, stats, map data.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class ReportService {

    private final DiseaseReportRepository reportRepo;
    private final UserRepository userRepo;
    private final PredictionService predictionService;
    private final AlertService alertService;
    private final XpService xpService;
    private final BadgeService badgeService;

    /**
     * Submit a new disease report, run ML prediction, award XP.
     */
    public Map<String, Object> submitReport(ReportRequest req, String userId) {
        var prediction = predictionService.predict(
                req.getLocation(),
                Math.max(req.getReportedCases(), 1),
                req.getWaterQualityIndex() == 0 ? 60.0 : req.getWaterQualityIndex(),
                req.getRainfallMm(),
                req.getTemperature() == 0 ? 28.0 : req.getTemperature(),
                req.getPopulationDensity() == 0 ? 500.0 : req.getPopulationDensity()
        );

        var report = DiseaseReport.builder()
                .userId(userId)
                .name(req.getName())
                .age(req.getAge())
                .location(req.getLocation())
                .description(req.getDescription())
                .symptoms(req.getSymptoms())
                .waterSource(req.getWaterSource())
                .diseaseType(req.getDiseaseType())
                .riskLevel(prediction.getRiskLevel())
                .outbreakProbability(prediction.getPredictedOutbreakProbability())
                .suggestedAction(prediction.getSuggestedAction())
                .latitude(req.getLatitude())
                .longitude(req.getLongitude())
                .date(req.getDate() != null ? req.getDate() : LocalDate.now())
                .submittedAt(LocalDateTime.now())
                .build();

        reportRepo.save(report);
        log.info("Report submitted by user {} in {}, riskLevel={}", userId, req.getLocation(), prediction.getRiskLevel());

        // Award base XP
        int totalXp = XpHelper.XP_SUBMIT_REPORT;
        String badgeUnlocked = null;
        String missionDone = null;

        // If HIGH or CRITICAL, trigger alert & bonus XP
        if ("HIGH".equals(prediction.getRiskLevel()) || "CRITICAL".equals(prediction.getRiskLevel())) {
            totalXp += XpHelper.XP_TRIGGER_WARNING;
            alertService.triggerAlert(req.getLocation(), prediction.getRiskLevel(),
                    prediction.getSuggestedAction(), userId);
            badgeUnlocked = badgeService.checkAndAwardBadges(userId);
        }

        var xpResp = xpService.addXp(userId, totalXp, "Submitted disease report");
        if (badgeUnlocked == null) badgeUnlocked = badgeService.checkAndAwardBadges(userId);

        return Map.of(
                "report", report,
                "prediction", prediction,
                "xp", xpResp,
                "badgeUnlocked", Optional.ofNullable(badgeUnlocked).orElse(""),
                "missionCompleted", Optional.ofNullable(missionDone).orElse("")
        );
    }

    /**
     * Get all reports with optional filters.
     */
    public List<DiseaseReport> getAllReports(String location, String disease,
                                              String startDate, String endDate) {
        var all = reportRepo.findAll();
        return all.stream()
                .filter(r -> location == null || r.getLocation().toLowerCase().contains(location.toLowerCase()))
                .filter(r -> disease == null || r.getDiseaseType().equalsIgnoreCase(disease))
                .filter(r -> startDate == null || !r.getDate().isBefore(LocalDate.parse(startDate)))
                .filter(r -> endDate == null || !r.getDate().isAfter(LocalDate.parse(endDate)))
                .sorted(Comparator.comparing(DiseaseReport::getSubmittedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .collect(Collectors.toList());
    }

    /**
     * Update report status; award bonus XP on VERIFIED.
     */
    public DiseaseReport updateStatus(String reportId, String newStatus) {
        var report = reportRepo.findById(reportId)
                .orElseThrow(() -> new ResourceNotFoundException("Report not found: " + reportId));

        var status = DiseaseReport.ReportStatus.valueOf(newStatus.toUpperCase());
        report.setStatus(status);
        reportRepo.save(report);

        // Bonus XP when admin verifies
        if (status == DiseaseReport.ReportStatus.VERIFIED && report.getUserId() != null) {
            xpService.addXp(report.getUserId(), XpHelper.XP_REPORT_VERIFIED, "Report verified by admin");
            badgeService.checkAndAwardBadges(report.getUserId());
        }

        return report;
    }

    /**
     * Dashboard statistics.
     */
    public Map<String, Object> getDashboardStats() {
        var all = reportRepo.findAll();
        long active = all.stream().filter(r -> r.getStatus() != DiseaseReport.ReportStatus.RESOLVED).count();
        long pending = reportRepo.countByStatus(DiseaseReport.ReportStatus.PENDING);
        long highCritical = all.stream()
                .filter(r -> "HIGH".equals(r.getRiskLevel()) || "CRITICAL".equals(r.getRiskLevel())).count();
        long totalReports = all.size();
        long resolved = reportRepo.countByStatus(DiseaseReport.ReportStatus.RESOLVED);

        return Map.of(
                "totalActiveCases", active,
                "highCriticalZones", highCritical,
                "pendingReports", pending,
                "totalReports", totalReports,
                "resolvedReports", resolved
        );
    }

    /**
     * Map data for Leaflet.js — location, coordinates, risk level.
     */
    public List<Map<String, Object>> getMapData() {
        return reportRepo.findAll().stream()
                .filter(r -> r.getLatitude() != 0 || r.getLongitude() != 0)
                .map(r -> {
                    Map<String, Object> m = new HashMap<>();
                    m.put("id", r.getId());
                    m.put("location", r.getLocation());
                    m.put("lat", r.getLatitude());
                    m.put("lng", r.getLongitude());
                    m.put("risk_level", r.getRiskLevel());
                    m.put("disease", r.getDiseaseType());
                    m.put("date", r.getDate());
                    return m;
                }).collect(Collectors.toList());
    }

    /** Cases trend — last 30 days. */
    public List<Map<String, Object>> getTrend() {
        var cutoff = LocalDate.now().minusDays(30);
        return reportRepo.findAll().stream()
                .filter(r -> r.getDate() != null && !r.getDate().isBefore(cutoff))
                .collect(Collectors.groupingBy(DiseaseReport::getDate, Collectors.counting()))
                .entrySet().stream()
                .map(e -> Map.<String, Object>of("date", e.getKey().toString(), "count", e.getValue()))
                .sorted(Comparator.comparing(m -> m.get("date").toString()))
                .collect(Collectors.toList());
    }

    /** Cases grouped by disease type. */
    public List<Map<String, Object>> getByDisease() {
        return reportRepo.findAll().stream()
                .collect(Collectors.groupingBy(DiseaseReport::getDiseaseType, Collectors.counting()))
                .entrySet().stream()
                .map(e -> Map.<String, Object>of("disease", e.getKey(), "count", e.getValue()))
                .collect(Collectors.toList());
    }

    /** Cases grouped by water source. */
    public List<Map<String, Object>> getByWaterSource() {
        return reportRepo.findAll().stream()
                .collect(Collectors.groupingBy(DiseaseReport::getWaterSource, Collectors.counting()))
                .entrySet().stream()
                .map(e -> Map.<String, Object>of("source", e.getKey(), "count", e.getValue()))
                .collect(Collectors.toList());
    }

    /** Reports grouped by status. */
    public List<Map<String, Object>> getByStatus() {
        return reportRepo.findAll().stream()
                .collect(Collectors.groupingBy(r -> r.getStatus().name(), Collectors.counting()))
                .entrySet().stream()
                .map(e -> Map.<String, Object>of("status", e.getKey(), "count", e.getValue()))
                .collect(Collectors.toList());
    }

    /** Export all reports as CSV string. */
    public String exportCsv() {
        var sb = new StringBuilder();
        sb.append("ID,Name,Age,Location,Disease,Symptoms,Water Source,Risk Level,Status,Date\n");
        reportRepo.findAll().forEach(r -> sb.append(String.join(",",
                safe(r.getId()), safe(r.getName()), String.valueOf(r.getAge()),
                safe(r.getLocation()), safe(r.getDiseaseType()),
                safe(r.getSymptoms() != null ? String.join("|", r.getSymptoms()) : ""),
                safe(r.getWaterSource()), safe(r.getRiskLevel()),
                safe(r.getStatus().name()),
                r.getDate() != null ? r.getDate().toString() : ""
        )).append("\n"));
        return sb.toString();
    }

    private String safe(String val) {
        return val == null ? "" : "\"" + val.replace("\"", "'") + "\"";
    }
}
