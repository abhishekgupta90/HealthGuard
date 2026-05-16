package com.healthguard.service;

import com.healthguard.model.*;
import com.healthguard.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;

/**
 * Badge evaluation and awarding engine.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class BadgeService {

    private final UserGameProfileRepository profileRepo;
    private final BadgeRepository badgeRepo;
    private final DiseaseReportRepository reportRepo;
    private final WaterQualityRepository waterRepo;
    private final XpService xpService;

    /**
     * Evaluate all badge conditions for a user after an XP-earning action.
     * Returns the name of any newly unlocked badge (or null).
     */
    public String checkAndAwardBadges(String userId) {
        var profile = xpService.getOrCreateProfile(userId);
        var allBadges = badgeRepo.findAll();
        var earnedIds = profile.getBadges().stream()
                .map(UserGameProfile.EarnedBadge::getBadgeId).collect(java.util.stream.Collectors.toSet());

        String newBadge = null;
        for (Badge badge : allBadges) {
            if (earnedIds.contains(badge.getBadgeId())) continue;
            if (meetsCondition(userId, badge, profile)) {
                awardBadge(profile, badge);
                // Award badge XP
                xpService.addXp(userId, badge.getXpReward(), "Badge unlocked: " + badge.getName());
                newBadge = badge.getIcon() + " " + badge.getName();
                log.info("Badge '{}' awarded to user {}", badge.getName(), userId);
                break; // award one at a time, re-check on next action
            }
        }
        return newBadge;
    }

    private boolean meetsCondition(String userId, Badge badge, UserGameProfile profile) {
        return switch (badge.getCondition()) {
            case "FIRST_REPORT" -> reportRepo.findByUserId(userId).size() >= 1;
            case "STREAK_7" -> profile.getStreak() != null && profile.getStreak().getCurrentStreak() >= 7;
            case "WATER_LOGS_5" -> waterRepo.countByLoggedBy(userId) >= 5;
            case "XP_500" -> profile.getTotalXP() >= 500;
            case "ALERT_TRIGGERED" -> profile.getMissionsCompleted().contains("ALERT_TRIGGERED");
            case "WATER_LOGS_10" -> waterRepo.countByLoggedBy(userId) >= 10;
            case "ALERTS_SHARED_5" -> profile.getMissionsCompleted().stream()
                    .filter(m -> m.equals("SHARE_ALERT")).count() >= 5;
            case "LEVEL_10" -> profile.getCurrentLevel() >= 10;
            case "REPORTS_VERIFIED_20" -> reportRepo.findByUserId(userId).stream()
                    .filter(r -> r.getStatus() == DiseaseReport.ReportStatus.VERIFIED).count() >= 20;
            default -> false;
        };
    }

    private void awardBadge(UserGameProfile profile, Badge badge) {
        profile.getBadges().add(UserGameProfile.EarnedBadge.builder()
                .badgeId(badge.getBadgeId())
                .badgeName(badge.getName())
                .icon(badge.getIcon())
                .earnedAt(LocalDateTime.now())
                .build());
        profileRepo.save(profile);
    }

    public List<UserGameProfile.EarnedBadge> getUserBadges(String userId) {
        return xpService.getOrCreateProfile(userId).getBadges();
    }
}
