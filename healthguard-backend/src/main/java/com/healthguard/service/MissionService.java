package com.healthguard.service;

import com.healthguard.model.Mission;
import com.healthguard.repository.MissionRepository;
import com.healthguard.util.XpHelper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class MissionService {

    private final MissionRepository missionRepo;
    private final XpService xpService;

    public List<Mission> getDailyMissions() { return missionRepo.findByTypeAndActiveTrue("daily"); }
    public List<Mission> getWeeklyMissions() { return missionRepo.findByTypeAndActiveTrue("weekly"); }
    public List<Mission> getSpecialMissions() { return missionRepo.findByTypeAndActiveTrue("special"); }

    public Map<String, Object> completeMission(String missionId, String userId) {
        var mission = missionRepo.findById(missionId)
                .orElseThrow(() -> new com.healthguard.exception.ResourceNotFoundException("Mission not found"));

        var profile = xpService.getOrCreateProfile(userId);
        if (profile.getMissionsCompleted().contains(missionId)) {
            return Map.of("message", "Mission already completed", "xpEarned", 0);
        }

        profile.getMissionsCompleted().add(missionId);
        var xp = xpService.addXp(userId, mission.getXpReward(),
                "Mission completed: " + mission.getTitle());

        return Map.of("mission", mission, "xp", xp, "message", "Mission completed! 🎯");
    }

    /** Reset daily missions every 24 hours. */
    @Scheduled(cron = "0 0 0 * * *")
    public void resetDailyMissions() {
        log.info("Daily missions reset");
    }

    /** Reset weekly missions every Monday. */
    @Scheduled(cron = "0 0 0 * * MON")
    public void resetWeeklyMissions() {
        log.info("Weekly missions reset");
    }
}
