package com.healthguard.util;

import com.healthguard.model.*;
import com.healthguard.repository.*;
import com.healthguard.service.XpService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

/**
 * Tracks mission completion after every user action.
 * Maps action keys (SUBMIT_REPORT, LOG_WATER, etc.) to active missions
 * and awards XP when targets are met.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class MissionTracker {

    private final UserGameProfileRepository profileRepo;
    private final MissionRepository missionRepo;
    private final DiseaseReportRepository reportRepo;
    private final WaterQualityRepository waterRepo;
    private final XpService xpService;

    /**
     * Evaluate missions triggered by a specific user action.
     *
     * @param userId    The user performing the action
     * @param actionKey The action type (e.g. "SUBMIT_REPORT", "LOG_WATER")
     * @return List of mission titles that were just completed
     */
    public List<String> checkMissionCompletion(String userId, String actionKey) {
        var profile = xpService.getOrCreateProfile(userId);
        var activeMissions = missionRepo.findAll().stream()
                .filter(Mission::isActive)
                .toList();

        List<String> newlyCompleted = new ArrayList<>();

        for (var mission : activeMissions) {
            // Skip already-completed missions
            if (profile.getMissionsCompleted().contains(mission.getMissionId())) continue;

            // Skip missions not triggered by this action
            if (!mission.getActionKey().equals(actionKey)) continue;

            if (targetReached(userId, mission, profile)) {
                profile.getMissionsCompleted().add(mission.getMissionId());
                profileRepo.save(profile);
                xpService.addXp(userId, mission.getXpReward(),
                        "Mission completed: " + mission.getTitle());
                newlyCompleted.add(mission.getTitle());
                log.info("🎯 Mission '{}' completed by user {}", mission.getTitle(), userId);
            }
        }

        return newlyCompleted;
    }

    /**
     * Check if a user has reached the target count for a mission.
     */
    private boolean targetReached(String userId, Mission mission, UserGameProfile profile) {
        int current = switch (mission.getActionKey()) {
            case "SUBMIT_REPORT"  -> reportRepo.findByUserId(userId).size();
            case "LOG_WATER"      -> (int) waterRepo.countByLoggedBy(userId);
            case "COMPLETE_QUIZ"  -> (int) profile.getQuizHistory().size();
            case "SHARE_ALERT"    -> (int) profile.getMissionsCompleted().stream()
                                        .filter(m -> m.equals("SHARE_ALERT")).count();
            case "REFER_MEMBER"   -> (int) profile.getMissionsCompleted().stream()
                                        .filter(m -> m.equals("REFER_MEMBER")).count();
            case "BADGE_UNLOCK"   -> profile.getBadges().size();
            case "LEVEL_UP"       -> profile.getCurrentLevel();
            case "TRIGGER_WARNING"-> (int) profile.getMissionsCompleted().stream()
                                        .filter(m -> m.equals("ALERT_TRIGGERED")).count();
            default               -> 0;
        };
        return current >= mission.getTargetCount();
    }
}
