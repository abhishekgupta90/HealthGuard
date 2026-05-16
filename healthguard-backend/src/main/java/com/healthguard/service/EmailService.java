package com.healthguard.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.*;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

/**
 * Async email notifications via JavaMailSender.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    /**
     * Send HealthGuard alert email to health officers.
     * @Async ensures non-blocking execution.
     */
    @Async
    public void sendAlertEmail(String to, String location, String riskLevel,
                               String message, String suggestedAction) {
        try {
            var helper = new MimeMessageHelper(mailSender.createMimeMessage(), true, "UTF-8");
            helper.setFrom("HealthGuard <" + fromEmail + ">");
            helper.setTo(to);
            helper.setSubject("🚨 HealthGuard Alert — " + riskLevel + " RISK in " + location);
            helper.setText(buildAlertHtml(location, riskLevel, message, suggestedAction), true);
            mailSender.send(helper.getMimeMessage());
            log.info("Alert email sent to {} for location {}", to, location);
        } catch (Exception e) {
            log.error("Failed to send alert email to {}: {}", to, e.getMessage());
        }
    }

    /**
     * Send welcome email on registration.
     */
    @Async
    public void sendWelcomeEmail(String to, String name) {
        try {
            var helper = new MimeMessageHelper(mailSender.createMimeMessage(), true, "UTF-8");
            helper.setFrom("HealthGuard <" + fromEmail + ">");
            helper.setTo(to);
            helper.setSubject("Welcome to HealthGuard 💙 — Protecting Communities, One Report at a Time");
            helper.setText(buildWelcomeHtml(name), true);
            mailSender.send(helper.getMimeMessage());
            log.info("Welcome email sent to {}", to);
        } catch (Exception e) {
            log.error("Failed to send welcome email to {}: {}", to, e.getMessage());
        }
    }

    /**
     * Send badge unlock notification email.
     */
    @Async
    public void sendBadgeEmail(String to, String name, String badgeName, String badgeIcon) {
        try {
            var helper = new MimeMessageHelper(mailSender.createMimeMessage(), true, "UTF-8");
            helper.setFrom("HealthGuard <" + fromEmail + ">");
            helper.setTo(to);
            helper.setSubject(badgeIcon + " HealthGuard — You earned the " + badgeName + " badge!");
            helper.setText(buildBadgeHtml(name, badgeName, badgeIcon), true);
            mailSender.send(helper.getMimeMessage());
        } catch (Exception e) {
            log.error("Failed to send badge email: {}", e.getMessage());
        }
    }

    private String buildAlertHtml(String location, String riskLevel, String message, String action) {
        String color = switch (riskLevel) {
            case "CRITICAL" -> "#000000";
            case "HIGH" -> "#dc2626";
            case "MEDIUM" -> "#d97706";
            default -> "#16a34a";
        };
        return """
            <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px">
              <div style="background:linear-gradient(135deg,#1d4ed8,#16a34a);padding:20px;border-radius:8px;text-align:center">
                <h1 style="color:white;margin:0">🏥 HealthGuard</h1>
                <p style="color:#e0f2fe;margin:5px 0">Protecting Communities, One Report at a Time</p>
              </div>
              <div style="padding:20px;background:#f9fafb;border-radius:8px;margin-top:16px">
                <h2 style="color:%s">🚨 %s RISK ALERT</h2>
                <p><strong>📍 Location:</strong> %s</p>
                <p><strong>⚠️ Risk Level:</strong> <span style="color:%s;font-weight:bold">%s</span></p>
                <p><strong>📋 Details:</strong> %s</p>
                <div style="background:#fef3c7;border-left:4px solid #d97706;padding:12px;border-radius:4px;margin-top:12px">
                  <strong>✅ Suggested Action:</strong><br>%s
                </div>
              </div>
              <p style="color:#6b7280;font-size:12px;text-align:center;margin-top:16px">
                HealthGuard v1.0.0 | healthguard.in
              </p>
            </div>
            """.formatted(color, riskLevel, location, color, riskLevel, message, action);
    }

    private String buildWelcomeHtml(String name) {
        return """
            <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px">
              <div style="background:linear-gradient(135deg,#1d4ed8,#16a34a);padding:30px;border-radius:8px;text-align:center">
                <h1 style="color:white">🏥 Welcome to HealthGuard!</h1>
                <p style="color:#e0f2fe">Protecting Communities, One Report at a Time</p>
              </div>
              <div style="padding:24px">
                <h2>Hello, %s! 👋</h2>
                <p>You've joined the HealthGuard community. Together we monitor water-borne diseases and keep our communities safe.</p>
                <ul>
                  <li>📋 Submit disease reports and earn XP</li>
                  <li>💧 Monitor water quality in your zone</li>
                  <li>🏆 Climb the leaderboard and earn badges</li>
                  <li>🎯 Complete daily missions for bonus XP</li>
                </ul>
                <p style="color:#6b7280">Start earning XP today — submit your first report and unlock the <strong>🩺 First Responder</strong> badge!</p>
              </div>
            </div>
            """.formatted(name);
    }

    private String buildBadgeHtml(String name, String badgeName, String badgeIcon) {
        return """
            <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;text-align:center">
              <div style="background:linear-gradient(135deg,#1d4ed8,#16a34a);padding:20px;border-radius:8px">
                <h1 style="color:white">🏥 HealthGuard</h1>
              </div>
              <div style="padding:30px">
                <div style="font-size:64px">%s</div>
                <h2>Congratulations, %s!</h2>
                <h3 style="color:#1d4ed8">You earned the <em>%s</em> badge!</h3>
                <p>Keep reporting, keep earning, keep protecting your community.</p>
              </div>
            </div>
            """.formatted(badgeIcon, name, badgeName);
    }
}
