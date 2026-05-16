package com.healthguard.util;

import com.healthguard.model.*;
import com.healthguard.repository.*;
import com.healthguard.service.XpService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Utility component — evaluates badge unlock conditions after every XP-earning action.
 * Called by services after submitting reports, logging water quality, completing quiz, etc.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class BadgeChecker {

    private final UserGameProfileRepository profileRepo;
    private final BadgeRepository badgeRepo;
    private final DiseaseReportRepository reportRepo;
    private final WaterQualityRepository waterRepo;
    private final XpService xpService;

    /**
     * Check all badge conditions for a user and award any newly unlocked badges.
     *
     * @param userId The ID of the user to check
     * @return Name of the first newly unlocked badge, or null if none
     */
    public String checkAndAwardBadges(String userId) {
        var profile = xpService.getOrCreateProfile(userId);
        var allBadges = badgeRepo.findAll();

        Set<String> earnedIds = profile.getBadges().stream()
                .map(UserGameProfile.EarnedBadge::getBadgeId)
                .collect(Collectors.toSet());

        for (var badge : allBadges) {
            if (earnedIds.contains(badge.getBadgeId())) continue;

            if (conditionMet(userId, badge.getCondition(), profile)) {
                awardBadge(profile, badge);
                // Award badge XP bonus
                xpService.addXp(userId, badge.getXpReward(), "Badge unlocked: " + badge.getName());
                log.info("🏅 Badge '{}' awarded to user {}", badge.getName(), userId);
                return badge.getIcon() + " " + badge.getName();
            }
        }
        return null;
    }

    /**
     * Evaluate a specific badge condition for a user profile.
     */
    private boolean conditionMet(String userId, String condition, UserGameProfile profile) {
        return switch (condition) {
            case "FIRST_REPORT"         -> !reportRepo.findByUserId(userId).isEmpty();
            case "STREAK_7"             -> profile.getStreak() != null
                                            && profile.getStreak().getCurrentStreak() >= 7;
            case "WATER_LOGS_5"         -> waterRepo.countByLoggedBy(userId) >= 5;
            case "WATER_LOGS_10"        -> waterRepo.countByLoggedBy(userId) >= 10;
            case "XP_500"               -> profile.getTotalXP() >= 500;
            case "LEVEL_10"             -> profile.getCurrentLevel() >= 10;
            case "ALERT_TRIGGERED"      -> profile.getMissionsCompleted()
                                            .contains("ALERT_TRIGGERED");
            case "ALERTS_SHARED_5"      -> profile.getMissionsCompleted().stream()
                                            .filter(m -> m.equals("SHARE_ALERT")).count() >= 5;
            case "QUICK_REPORTER"       -> profile.getMissionsCompleted()
                                            .contains("QUICK_REPORTER");
            case "REPORTS_VERIFIED_20"  -> reportRepo.findByUserId(userId).stream()
                                            .filter(r -> r.getStatus() == DiseaseReport.ReportStatus.VERIFIED)
                                            .count() >= 20;
            default -> false;
        };
    }

    /**
     * Persist badge award to the user's game profile.
     */
    private void awardBadge(UserGameProfile profile, com.healthguard.model.Badge badge) {
        profile.getBadges().add(
            UserGameProfile.EarnedBadge.builder()
                .badgeId(badge.getBadgeId())
                .badgeName(badge.getName())
                .icon(badge.getIcon())
                .earnedAt(LocalDateTime.now())
                .build()
        );
        profileRepo.save(profile);
    }
}
