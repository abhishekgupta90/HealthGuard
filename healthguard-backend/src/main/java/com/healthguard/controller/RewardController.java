package com.healthguard.controller;

import com.healthguard.repository.UserRepository;
import com.healthguard.service.RewardService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/rewards")
@RequiredArgsConstructor
@Tag(name = "Reward Store", description = "Redeem XP for rewards")
public class RewardController {

    private final RewardService rewardService;
    private final UserRepository userRepo;

    @GetMapping
    public ResponseEntity<?> available() { return ResponseEntity.ok(rewardService.getAvailableRewards()); }

    @PostMapping("/redeem")
    public ResponseEntity<?> redeem(@RequestBody Map<String, String> body,
                                     @AuthenticationPrincipal UserDetails ud) {
        var user = userRepo.findByEmail(ud.getUsername()).orElseThrow();
        return ResponseEntity.ok(rewardService.redeemReward(body.get("rewardId"), user.getId()));
    }
}
