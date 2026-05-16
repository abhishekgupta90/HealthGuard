package com.healthguard.controller;

import com.healthguard.repository.UserRepository;
import com.healthguard.service.GameService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Tag(name = "Gamification", description = "XP, levels, badges, leaderboard")
public class GameController {

    private final GameService gameService;
    private final UserRepository userRepo;

    @GetMapping("/game/profile")
    public ResponseEntity<?> profile(@AuthenticationPrincipal UserDetails ud) {
        var user = userRepo.findByEmail(ud.getUsername()).orElseThrow();
        return ResponseEntity.ok(gameService.getFullProfile(user.getId()));
    }

    @GetMapping("/game/profile/badges")
    public ResponseEntity<?> badges(@AuthenticationPrincipal UserDetails ud) {
        var user = userRepo.findByEmail(ud.getUsername()).orElseThrow();
        return ResponseEntity.ok(gameService.getProfile(user.getId()).getBadges());
    }

    @GetMapping("/leaderboard")
    public ResponseEntity<?> leaderboard() { return ResponseEntity.ok(gameService.getLeaderboard()); }

    @GetMapping("/leaderboard/weekly")
    public ResponseEntity<?> weekly() { return ResponseEntity.ok(gameService.getWeeklyLeaderboard()); }

    @GetMapping("/leaderboard/zone/{id}")
    public ResponseEntity<?> zone(@PathVariable String id) {
        return ResponseEntity.ok(gameService.getZoneLeaderboard(id));
    }
}
