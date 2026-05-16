package com.healthguard.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.time.LocalDate;
import java.util.List;

@Data
public class ReportRequest {

    @NotBlank(message = "Name is required")
    private String name;

    @Min(1) @Max(120)
    private int age;

    @NotBlank(message = "Location is required")
    private String location;

    @NotEmpty(message = "At least one symptom required")
    private List<String> symptoms;

    @NotBlank(message = "Water source is required")
    private String waterSource;

    @NotBlank(message = "Disease type is required")
    private String diseaseType;

    private String description;

    private LocalDate date;

    private double latitude;
    private double longitude;

    // For ML prediction
    private int reportedCases;
    private double waterQualityIndex;
    private double rainfallMm;
    private double temperature;
    private double populationDensity;
}
