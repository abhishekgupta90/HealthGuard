package com.healthguard.controller;

import com.healthguard.dto.request.ReportRequest;
import com.healthguard.repository.UserRepository;
import com.healthguard.service.ReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequiredArgsConstructor
@Tag(name = "Disease Reports", description = "Submit and manage health reports")
public class ReportController {

    private final ReportService reportService;
    private final UserRepository userRepo;

    @PostMapping("/api/report")
    @Operation(summary = "Submit a disease report (+50 XP)")
    public ResponseEntity<Map<String, Object>> submit(
            @Valid @RequestBody ReportRequest req,
            @AuthenticationPrincipal UserDetails userDetails) {
        var user = userRepo.findByEmail(userDetails.getUsername()).orElseThrow();
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(reportService.submitReport(req, user.getId()));
    }

    @GetMapping("/api/reports")
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR')")
    @Operation(summary = "Get all reports with optional filters")
    public ResponseEntity<?> getAll(
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String disease,
            @RequestParam(required = false) String startDate,
            @RequestParam(required = false) String endDate) {
        return ResponseEntity.ok(reportService.getAllReports(location, disease, startDate, endDate));
    }

    @PutMapping("/api/report/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR')")
    @Operation(summary = "Update report status (PENDING/VERIFIED/RESOLVED)")
    public ResponseEntity<?> updateStatus(@PathVariable String id,
                                           @RequestParam String status) {
        return ResponseEntity.ok(reportService.updateStatus(id, status));
    }

    @GetMapping("/api/reports/stats")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> stats() { return ResponseEntity.ok(reportService.getDashboardStats()); }

    @GetMapping("/api/reports/map-data")
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR')")
    public ResponseEntity<?> mapData() { return ResponseEntity.ok(reportService.getMapData()); }

    @GetMapping("/api/reports/trend")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> trend() { return ResponseEntity.ok(reportService.getTrend()); }

    @GetMapping("/api/reports/by-disease")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> byDisease() { return ResponseEntity.ok(reportService.getByDisease()); }

    @GetMapping("/api/reports/by-source")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> bySource() { return ResponseEntity.ok(reportService.getByWaterSource()); }

    @GetMapping("/api/reports/by-status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> byStatus() { return ResponseEntity.ok(reportService.getByStatus()); }

    @GetMapping("/api/reports/export-csv")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> exportCsv() {
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=healthguard-reports.csv")
                .contentType(MediaType.parseMediaType("text/csv"))
                .body(reportService.exportCsv());
    }
}

