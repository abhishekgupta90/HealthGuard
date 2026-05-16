package com.healthguard.controller;

import com.healthguard.repository.UserRepository;
import com.healthguard.service.MissionService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/missions")
@RequiredArgsConstructor
@Tag(name = "Missions", description = "Daily, weekly and special missions")
public class MissionController {

    private final MissionService missionService;
    private final UserRepository userRepo;

    @GetMapping("/daily")
    public ResponseEntity<?> daily() { return ResponseEntity.ok(missionService.getDailyMissions()); }

    @GetMapping("/weekly")
    public ResponseEntity<?> weekly() { return ResponseEntity.ok(missionService.getWeeklyMissions()); }

    @PostMapping("/complete")
    public ResponseEntity<?> complete(@RequestBody Map<String, String> body,
                                       @AuthenticationPrincipal UserDetails ud) {
        var user = userRepo.findByEmail(ud.getUsername()).orElseThrow();
        return ResponseEntity.ok(missionService.completeMission(body.get("missionId"), user.getId()));
    }
}
