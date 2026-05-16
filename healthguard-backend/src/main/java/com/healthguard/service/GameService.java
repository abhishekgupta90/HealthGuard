package com.healthguard.service;

import com.healthguard.dto.response.LeaderboardResponse;
import com.healthguard.model.UserGameProfile;
import com.healthguard.repository.*;
import com.healthguard.util.XpHelper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.Collectors;

/**
 * Game profile management and leaderboard engine.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class GameService {

    private final UserGameProfileRepository profileRepo;
    private final UserRepository userRepo;
    private final XpService xpService;
    private final XpHelper xpHelper;

    public UserGameProfile getProfile(String userId) {
        return xpService.getOrCreateProfile(userId);
    }

    public Map<String, Object> getFullProfile(String userId) {
        var profile = xpService.getOrCreateProfile(userId);
        int nextLevelXp = xpHelper.getXpForNextLevel(profile.getCurrentLevel());
        int curLevelXp = xpHelper.getXpForCurrentLevel(profile.getCurrentLevel());
        int progress = nextLevelXp > 0
                ? (int) (((double)(profile.getTotalXP() - curLevelXp) / (nextLevelXp - curLevelXp)) * 100)
                : 100;

        return Map.of(
                "profile", profile,
                "levelProgress", Math.min(progress, 100),
                "xpToNextLevel", Math.max(nextLevelXp - profile.getTotalXP(), 0),
                "badgeCount", profile.getBadges().size()
        );
    }

    /** All-time leaderboard — top 10 by total XP. */
    public List<LeaderboardResponse> getLeaderboard() {
        var profiles = profileRepo.findTop10ByOrderByTotalXPDesc();
        return buildLeaderboard(profiles);
    }

    /** Weekly leaderboard — top 10 by weekly XP. */
    public List<LeaderboardResponse> getWeeklyLeaderboard() {
        var profiles = profileRepo.findTop10ByOrderByWeeklyXPDesc();
        return buildLeaderboard(profiles);
    }

    /** Zone leaderboard — filter users by location zone. */
    public List<LeaderboardResponse> getZoneLeaderboard(String zone) {
        var zoneUsers = userRepo.findAll().stream()
                .filter(u -> u.getLocation() != null && u.getLocation().toLowerCase().contains(zone.toLowerCase()))
                .map(u -> u.getId())
                .collect(Collectors.toList());

        return profileRepo.findByUserIdIn(zoneUsers).stream()
                .sorted(Comparator.comparingInt(UserGameProfile::getTotalXP).reversed())
                .limit(10)
                .collect(Collectors.collectingAndThen(
                        Collectors.toList(),
                        this::buildLeaderboard));
    }

    private List<LeaderboardResponse> buildLeaderboard(List<UserGameProfile> profiles) {
        var rank = new AtomicInteger(1);
        return profiles.stream().map(p -> {
            var user = userRepo.findById(p.getUserId());
            return LeaderboardResponse.builder()
                    .rank(rank.getAndIncrement())
                    .userId(p.getUserId())
                    .userName(user.map(u -> u.getName()).orElse("Unknown"))
                    .location(user.map(u -> u.getLocation()).orElse(""))
                    .totalXP(p.getTotalXP())
                    .weeklyXP(p.getWeeklyXP())
                    .level(p.getCurrentLevel())
                    .levelTitle(p.getCurrentLevelTitle())
                    .badgeCount(p.getBadges().size())
                    .topBadgeIcon(p.getBadges().isEmpty() ? "" : p.getBadges().get(p.getBadges().size() - 1).getIcon())
                    .build();
        }).collect(Collectors.toList());
    }

    /** Reset weekly XP every Monday at midnight. */
    @Scheduled(cron = "0 0 0 * * MON")
    public void weeklyReset() {
        xpService.resetWeeklyXp();
        log.info("Weekly XP reset completed");
    }
}
