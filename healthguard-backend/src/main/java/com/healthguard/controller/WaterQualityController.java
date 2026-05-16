package com.healthguard.controller;

import com.healthguard.dto.request.WaterQualityRequest;
import com.healthguard.repository.UserRepository;
import com.healthguard.service.WaterQualityService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/water-quality")
@RequiredArgsConstructor
@Tag(name = "Water Quality", description = "Log and view water quality data")
public class WaterQualityController {

    private final WaterQualityService service;
    private final UserRepository userRepo;

    @PostMapping
    public ResponseEntity<?> log(@Valid @RequestBody WaterQualityRequest req,
                                  @AuthenticationPrincipal UserDetails ud) {
        var user = userRepo.findByEmail(ud.getUsername()).orElseThrow();
        return ResponseEntity.status(HttpStatus.CREATED).body(service.logWaterQuality(req, user.getId()));
    }

    @GetMapping
    public ResponseEntity<?> getAll() { return ResponseEntity.ok(service.getAll()); }

    @GetMapping("/{location}")
    public ResponseEntity<?> byLocation(@PathVariable String location) {
        return ResponseEntity.ok(service.getByLocation(location));
    }
}
