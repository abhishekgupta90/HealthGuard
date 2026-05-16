package com.healthguard.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "badges")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class Badge {
    @Id private String badgeId;
    private String name;
    private String description;
    private String icon;
    private String condition;
    private String category;
    private int xpReward;
}
