package com.healthguard.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Document(collection = "rewards")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class Reward {
    @Id private String rewardId;
    private String title;
    private String description;
    private String partnerName;
    private String couponCode;
    private String imageUrl;
    private int xpCost;
    private int totalStock;
    private int redeemedCount;
    private boolean active;
    private LocalDateTime expiresAt;
}
