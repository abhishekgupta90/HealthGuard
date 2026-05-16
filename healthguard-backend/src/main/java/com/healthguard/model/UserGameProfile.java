package com.healthguard.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "user_game_profiles")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class UserGameProfile {

    @Id private String id;
    private String userId;

    @Builder.Default private int totalXP = 0;
    @Builder.Default private int weeklyXP = 0;
    @Builder.Default private int currentLevel = 1;
    @Builder.Default private String currentLevelTitle = "Health Rookie";

    @Builder.Default private List<EarnedBadge> badges = new ArrayList<>();
    @Builder.Default private List<String> missionsCompleted = new ArrayList<>();
    @Builder.Default private List<String> rewardsRedeemed = new ArrayList<>();
    @Builder.Default private List<String> quizHistory = new ArrayList<>();
    @Builder.Default private List<XpHistoryEntry> xpHistory = new ArrayList<>();

    private Streak streak;
    private String rank;

    // -- Embedded classes --

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class EarnedBadge {
        private String badgeId;
        private String badgeName;
        private String icon;
        private LocalDateTime earnedAt;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class Streak {
        @Builder.Default private int currentStreak = 0;
        @Builder.Default private int longestStreak = 0;
        private LocalDate lastReportDate;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class XpHistoryEntry {
        private int points;
        private String reason;
        private LocalDateTime timestamp;
    }
}
