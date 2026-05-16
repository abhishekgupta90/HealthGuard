package com.healthguard.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class PredictionResponse {
    @JsonProperty("risk_level")
    private String riskLevel;

    @JsonProperty("predicted_outbreak_probability")
    private double predictedOutbreakProbability;

    @JsonProperty("suggested_action")
    private String suggestedAction;
}
