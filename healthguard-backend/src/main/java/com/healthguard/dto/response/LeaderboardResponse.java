package com.healthguard.dto.response;

import lombok.*;
import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class LeaderboardResponse {
    private int rank;
    private String userId;
    private String userName;
    private String location;
    private int totalXP;
    private int weeklyXP;
    private int level;
    private String levelTitle;
    private int badgeCount;
    private String topBadgeIcon;
}
