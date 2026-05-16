package com.healthguard.service;

import com.healthguard.dto.request.WaterQualityRequest;
import com.healthguard.model.WaterQuality;
import com.healthguard.repository.WaterQualityRepository;
import com.healthguard.util.XpHelper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;

/**
 * Water quality monitoring — safety checks and XP awards.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class WaterQualityService {

    private final WaterQualityRepository waterRepo;
    private final XpService xpService;
    private final BadgeService badgeService;

    /** Log a new water quality test. Awards +40 XP. */
    public Map<String, Object> logWaterQuality(WaterQualityRequest req, String userId) {
        boolean safe = true;
        List<String> reasons = new ArrayList<>();

        if (req.getPH() < 6.5 || req.getPH() > 8.5) {
            safe = false; reasons.add("pH out of safe range (6.5–8.5): " + req.getPH());
        }
        if (req.getColiformBacteria() > 0) {
            safe = false; reasons.add("Coliform bacteria detected: " + req.getColiformBacteria() + " CFU/100mL");
        }
        if (req.getTurbidity() > 4) {
            safe = false; reasons.add("Turbidity too high (>4 NTU): " + req.getTurbidity());
        }

        var wq = WaterQuality.builder()
                .location(req.getLocation())
                .sourceType(req.getSourceType())
                .loggedBy(userId)
                .pH(req.getPH())
                .turbidity(req.getTurbidity())
                .tds(req.getTds())
                .coliformBacteria(req.getColiformBacteria())
                .isSafe(safe)
                .safetyReason(reasons.isEmpty() ? "Water is safe" : String.join("; ", reasons))
                .testDate(req.getTestDate() != null ? req.getTestDate() : LocalDate.now())
                .build();

        waterRepo.save(wq);
        log.info("Water quality logged by {} in {}, safe={}", userId, req.getLocation(), safe);

        var xp = xpService.addXp(userId, XpHelper.XP_WATER_QUALITY, "Logged water quality data");
        var badge = badgeService.checkAndAwardBadges(userId);

        return Map.of("waterQuality", wq, "xp", xp,
                "badgeUnlocked", Optional.ofNullable(badge).orElse(""));
    }

    public List<WaterQuality> getAll() { return waterRepo.findAll(); }
    public List<WaterQuality> getByLocation(String location) { return waterRepo.findByLocation(location); }
}
