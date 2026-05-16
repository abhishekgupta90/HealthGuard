package com.healthguard.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;
import java.util.List;

@Document(collection = "alerts")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class Alert {
    @Id private String id;
    private String location;
    private String riskLevel;
    private String message;
    private String triggeredBy;
    private List<String> sentTo;
    private boolean emailSent;
    private LocalDateTime timestamp;
}
