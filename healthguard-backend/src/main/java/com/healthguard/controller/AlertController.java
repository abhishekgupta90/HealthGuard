package com.healthguard.controller;

import com.healthguard.repository.UserRepository;
import com.healthguard.service.AlertService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Tag(name = "Alerts", description = "Trigger and view health alerts")
public class AlertController {

    private final AlertService alertService;
    private final UserRepository userRepo;

    @PostMapping("/alert")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> trigger(@RequestBody Map<String, String> body,
                                      @AuthenticationPrincipal UserDetails ud) {
        var user = userRepo.findByEmail(ud.getUsername()).orElseThrow();
        return ResponseEntity.ok(alertService.manualAlert(
                body.get("location"), body.get("riskLevel"),
                body.get("message"), user.getId()));
    }

    @GetMapping("/alerts")
    @PreAuthorize("hasAnyRole('ADMIN','DOCTOR')")
    public ResponseEntity<?> getAll() { return ResponseEntity.ok(alertService.getAllAlerts()); }
}
