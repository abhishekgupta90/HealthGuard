package com.healthguard.util;

import org.springframework.stereotype.Component;

/**
 * XP constants and level calculation helpers.
 */
@Component
public class XpHelper {

    // XP awards
    public static final int XP_SUBMIT_REPORT       = 50;
    public static final int XP_REPORT_VERIFIED      = 30;
    public static final int XP_WATER_QUALITY        = 40;
    public static final int XP_REFER_MEMBER         = 25;
    public static final int XP_COMPLETE_QUIZ        = 20;
    public static final int XP_QUIZ_PERFECT         = 10;
    public static final int XP_STREAK_7_DAY         = 100;
    public static final int XP_SHARE_ALERT          = 15;
    public static final int XP_TRIGGER_WARNING      = 200;
    public static final int XP_TRIGGER_ALERT        = 200;

    private static final int[] LEVEL_THRESHOLDS = {0, 100, 250, 500, 800, 1200, 1800, 2500, 3500, 5000};
    private static final String[] LEVEL_TITLES = {
        "Health Rookie", "Community Watcher", "Disease Reporter", "Water Guardian",
        "Health Advocate", "Alert Specialist", "Outbreak Preventer",
        "Public Health Expert", "Community Protector", "Health Champion"
    };

    /**
     * Calculate level from total XP (1-indexed).
     */
    public int calculateLevel(int totalXP) {
        int level = 1;
        for (int i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
            if (totalXP >= LEVEL_THRESHOLDS[i]) {
                level = i + 1;
                break;
            }
        }
        return Math.min(level, 10);
    }

    /**
     * Get the title for a given level.
     */
    public String getLevelTitle(int level) {
        int idx = Math.min(level - 1, LEVEL_TITLES.length - 1);
        return LEVEL_TITLES[Math.max(0, idx)];
    }

    /**
     * Get XP required for the next level.
     */
    public int getXpForNextLevel(int currentLevel) {
        if (currentLevel >= 10) return 0;
        return LEVEL_THRESHOLDS[currentLevel]; // next level index = currentLevel
    }

    /**
     * Get XP required for current level start.
     */
    public int getXpForCurrentLevel(int level) {
        return LEVEL_THRESHOLDS[Math.max(0, level - 1)];
    }
}
