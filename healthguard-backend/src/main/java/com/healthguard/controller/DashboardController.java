package com.healthguard.controller;

import com.healthguard.service.AlertService;
import com.healthguard.service.ReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

/**
 * Admin dashboard aggregated statistics endpoint.
 */
@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
@Tag(name = "Dashboard", description = "Admin dashboard statistics")
public class DashboardController {

    private final ReportService reportService;
    private final AlertService  alertService;

    /**
     * Returns combined stats: active cases, high/critical zones,
     * pending reports, alerts sent this week.
     */
    @GetMapping("/stats")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Get full dashboard statistics (ADMIN only)")
    public ResponseEntity<Map<String, Object>> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>(reportService.getDashboardStats());

        // Merge alert stats
        var alertStats = alertService.getDashboardAlertStats();
        stats.put("alertsSentThisWeek", alertStats.get("alertsSentThisWeek"));
        stats.put("totalAlerts",        alertStats.get("totalAlerts"));

        return ResponseEntity.ok(stats);
    }
}
