package com.healthguard.service;

import com.healthguard.dto.response.XpResponse;
import com.healthguard.exception.ResourceNotFoundException;
import com.healthguard.model.UserGameProfile;
import com.healthguard.repository.UserGameProfileRepository;
import com.healthguard.util.XpHelper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Core XP engine — awards points, levels up users, tracks history.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class XpService {

    private final UserGameProfileRepository profileRepo;
    private final XpHelper xpHelper;

    /**
     * Award XP to a user and compute level-up if applicable.
     */
    public XpResponse addXp(String userId, int points, String reason) {
        var profile = profileRepo.findByUserId(userId)
                .orElseGet(() -> createProfile(userId));

        int oldLevel = profile.getCurrentLevel();
        int newTotal = profile.getTotalXP() + points;
        int newWeekly = profile.getWeeklyXP() + points;
        int newLevel = xpHelper.calculateLevel(newTotal);
        String newTitle = xpHelper.getLevelTitle(newLevel);

        profile.setTotalXP(newTotal);
        profile.setWeeklyXP(newWeekly);
        profile.setCurrentLevel(newLevel);
        profile.setCurrentLevelTitle(newTitle);

        // Record XP history
        profile.getXpHistory().add(UserGameProfile.XpHistoryEntry.builder()
                .points(points)
                .reason(reason)
                .timestamp(LocalDateTime.now())
                .build());

        // Trim history to last 100 entries
        if (profile.getXpHistory().size() > 100) {
            profile.setXpHistory(profile.getXpHistory()
                    .subList(profile.getXpHistory().size() - 100, profile.getXpHistory().size()));
        }

        profileRepo.save(profile);
        log.info("User {} earned {} XP for '{}'. Total: {}", userId, points, reason, newTotal);

        return XpResponse.builder()
                .xpEarned(points)
                .totalXP(newTotal)
                .level(newLevel)
                .levelTitle(newTitle)
                .leveledUp(newLevel > oldLevel)
                .message("+%d XP — %s! 🎉".formatted(points, reason))
                .build();
    }

    /**
     * Get or create a game profile for a user.
     */
    public UserGameProfile getOrCreateProfile(String userId) {
        return profileRepo.findByUserId(userId)
                .orElseGet(() -> createProfile(userId));
    }

    /**
     * Get XP history for a user.
     */
    public List<UserGameProfile.XpHistoryEntry> getXpHistory(String userId) {
        return getOrCreateProfile(userId).getXpHistory();
    }

    /**
     * Reset weekly XP — called by scheduler every Monday.
     */
    public void resetWeeklyXp() {
        var profiles = profileRepo.findAll();
        profiles.forEach(p -> p.setWeeklyXP(0));
        profileRepo.saveAll(profiles);
        log.info("Weekly XP reset for {} users", profiles.size());
    }

    private UserGameProfile createProfile(String userId) {
        var profile = UserGameProfile.builder()
                .userId(userId)
                .streak(UserGameProfile.Streak.builder().build())
                .build();
        return profileRepo.save(profile);
    }
}
