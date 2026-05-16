package com.healthguard.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDate;

@Document(collection = "water_quality")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class WaterQuality {
    @Id private String id;
    private String location;
    private String sourceType;
    private String loggedBy;
    private double pH;
    private double turbidity;
    private double tds;
    private double coliformBacteria;
    private boolean isSafe;
    private String safetyReason;
    private LocalDate testDate;
}
