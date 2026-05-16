package com.healthguard.dto.response;

import lombok.*;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class XpResponse {
    private int xpEarned;
    private int totalXP;
    private int level;
    private String levelTitle;
    private boolean leveledUp;
    private String badgeUnlocked;
    private String missionCompleted;
    private String message;
}
