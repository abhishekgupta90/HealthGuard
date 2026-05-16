package com.healthguard.dto.request;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import java.time.LocalDate;

@Data
public class WaterQualityRequest {
    @NotBlank private String location;
    @NotBlank private String sourceType;
    private double pH;
    private double turbidity;
    private double tds;
    private double coliformBacteria;
    private LocalDate testDate;
}
