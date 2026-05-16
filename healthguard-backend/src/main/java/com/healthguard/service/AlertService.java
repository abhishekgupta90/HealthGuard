package com.healthguard.service;

import com.healthguard.model.Alert;
import com.healthguard.repository.*;
import com.healthguard.util.XpHelper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.*;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Alert engine — auto-triggers on HIGH/CRITICAL risk, sends emails, logs to MongoDB.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AlertService {

    private final AlertRepository alertRepo;
    private final UserRepository userRepo;
    private final EmailService emailService;
    private final XpService xpService;

    /**
     * Trigger an alert for a high-risk location, notify all health officers.
     */
    public Alert triggerAlert(String location, String riskLevel,
                              String suggestedAction, String triggeredBy) {
        var message = "⚠️ %s risk detected in %s. Action required: %s"
                .formatted(riskLevel, location, suggestedAction);

        // Find all ADMIN users (health officers) to notify
        var admins = userRepo.findAll().stream()
                .filter(u -> u.getRole().name().equals("ADMIN"))
                .collect(Collectors.toList());

        var sentTo = admins.stream().map(u -> u.getEmail()).collect(Collectors.toList());

        // Send async emails
        admins.forEach(admin ->
            emailService.sendAlertEmail(admin.getEmail(), location, riskLevel, message, suggestedAction)
        );

        var alert = Alert.builder()
                .location(location)
                .riskLevel(riskLevel)
                .message(message)
                .triggeredBy(triggeredBy)
                .sentTo(sentTo)
                .emailSent(!sentTo.isEmpty())
                .timestamp(LocalDateTime.now())
                .build();

        alertRepo.save(alert);
        log.warn("ALERT triggered: {} risk in {}, notified {} officers", riskLevel, location, sentTo.size());

        return alert;
    }

    /**
     * Manually trigger an alert (by admin) and award XP.
     */
    public Map<String, Object> manualAlert(String location, String riskLevel,
                                            String message, String userId) {
        var alert = triggerAlert(location, riskLevel, message, userId);
        var xp = xpService.addXp(userId, XpHelper.XP_TRIGGER_ALERT, "Alert triggered");
        return Map.of("alert", alert, "xp", xp);
    }

    public List<Alert> getAllAlerts() {
        return alertRepo.findAll().stream()
                .sorted(Comparator.comparing(Alert::getTimestamp, Comparator.reverseOrder()))
                .collect(Collectors.toList());
    }

    public Map<String, Object> getDashboardAlertStats() {
        var weekStart = LocalDateTime.now().with(DayOfWeek.MONDAY).toLocalDate().atStartOfDay();
        long weekCount = alertRepo.countByTimestampBetween(weekStart, LocalDateTime.now());
        return Map.of("alertsSentThisWeek", weekCount, "totalAlerts", alertRepo.count());
    }
}
