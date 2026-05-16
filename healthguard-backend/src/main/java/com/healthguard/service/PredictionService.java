package com.healthguard.service;

import com.healthguard.dto.response.PredictionResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

/**
 * Calls the Python Flask ML microservice for outbreak prediction.
 */
@Service
@Slf4j
public class PredictionService {

    @Value("${ml.service.url}")
    private String mlServiceUrl;

    private final RestTemplate restTemplate = new RestTemplate();

    /**
     * Predict disease outbreak probability for a given location/context.
     */
    public PredictionResponse predict(String location, int reportedCases,
                                      double waterQualityIndex, double rainfallMm,
                                      double temperature, double populationDensity) {
        var requestBody = Map.of(
                "location", location,
                "reported_cases", reportedCases,
                "water_quality_index", waterQualityIndex,
                "rainfall_mm", rainfallMm,
                "temperature", temperature,
                "population_density", populationDensity
        );

        try {
            var response = restTemplate.postForObject(
                    mlServiceUrl + "/predict",
                    requestBody,
                    PredictionResponse.class
            );
            log.info("ML prediction for {}: riskLevel={}, probability={}",
                    location,
                    response != null ? response.getRiskLevel() : "null",
                    response != null ? response.getPredictedOutbreakProbability() : 0);
            return response;
        } catch (Exception e) {
            log.warn("ML service unreachable, using fallback prediction: {}", e.getMessage());
            // Fallback: rule-based prediction
            return fallbackPrediction(reportedCases, waterQualityIndex);
        }
    }

    private PredictionResponse fallbackPrediction(int cases, double wqi) {
        String risk;
        double prob;
        String action;

        if (cases >= 20 || wqi < 30) {
            risk = "CRITICAL"; prob = 0.92;
            action = "Deploy emergency medical team and issue boil water advisory immediately";
        } else if (cases >= 10 || wqi < 50) {
            risk = "HIGH"; prob = 0.75;
            action = "Issue boil water advisory and deploy mobile health units";
        } else if (cases >= 5 || wqi < 70) {
            risk = "MEDIUM"; prob = 0.45;
            action = "Increase water quality monitoring and public health awareness";
        } else {
            risk = "LOW"; prob = 0.15;
            action = "Continue regular monitoring and preventive measures";
        }

        return PredictionResponse.builder()
                .riskLevel(risk)
                .predictedOutbreakProbability(prob)
                .suggestedAction(action)
                .build();
    }
}
