package com.healthguard.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Document(collection = "missions")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class Mission {
    @Id private String missionId;
    private String type; // daily, weekly, special
    private String title;
    private String description;
    private String condition;
    private String actionKey;
    private int targetCount;
    private int xpReward;
    private LocalDateTime expiresAt;
    private boolean active;
}
