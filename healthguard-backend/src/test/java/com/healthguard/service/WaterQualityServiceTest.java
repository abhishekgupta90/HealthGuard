package com.healthguard.service;

import com.healthguard.dto.request.WaterQualityRequest;
import com.healthguard.model.WaterQuality;
import com.healthguard.repository.WaterQualityRepository;
import com.healthguard.util.BadgeChecker;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

/**
 * Unit tests for WaterQualityService — safety flag logic.
 */
@ExtendWith(MockitoExtension.class)
class WaterQualityServiceTest {

    @Mock WaterQualityRepository waterRepo;
    @Mock XpService              xpService;
    @Mock BadgeChecker           badgeChecker;

    @InjectMocks WaterQualityService service;

    private WaterQualityRequest buildRequest(double pH, double turbidity, double coliform) {
        var req = new WaterQualityRequest();
        req.setLocation("Bhopal Zone 3");
        req.setSourceType("MUNICIPAL_TAP");
        req.setPH(pH);
        req.setTurbidity(turbidity);
        req.setTds(150);
        req.setColiformBacteria(coliform);
        req.setTestDate(LocalDate.now());
        return req;
    }

    @Test
    void logWaterQuality_shouldMarkSafe_whenAllParametersNormal() {
        when(waterRepo.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(xpService.addXp(any(), anyInt(), any())).thenReturn(null);

        Map<String, Object> result = service.logWaterQuality(buildRequest(7.2, 2.0, 0), "user1");
        WaterQuality wq = (WaterQuality) result.get("waterQuality");

        assertThat(wq.isSafe()).isTrue();
    }

    @Test
    void logWaterQuality_shouldMarkUnsafe_whenPhTooLow() {
        when(waterRepo.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(xpService.addXp(any(), anyInt(), any())).thenReturn(null);

        Map<String, Object> result = service.logWaterQuality(buildRequest(5.5, 2.0, 0), "user1");
        WaterQuality wq = (WaterQuality) result.get("waterQuality");

        assertThat(wq.isSafe()).isFalse();
        assertThat(wq.getSafetyReason()).contains("pH");
    }

    @Test
    void logWaterQuality_shouldMarkUnsafe_whenColiformDetected() {
        when(waterRepo.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(xpService.addXp(any(), anyInt(), any())).thenReturn(null);

        Map<String, Object> result = service.logWaterQuality(buildRequest(7.0, 2.0, 5.0), "user1");
        WaterQuality wq = (WaterQuality) result.get("waterQuality");

        assertThat(wq.isSafe()).isFalse();
        assertThat(wq.getSafetyReason()).contains("Coliform");
    }

    @Test
    void logWaterQuality_shouldMarkUnsafe_whenTurbidityTooHigh() {
        when(waterRepo.save(any())).thenAnswer(inv -> inv.getArgument(0));
        when(xpService.addXp(any(), anyInt(), any())).thenReturn(null);

        Map<String, Object> result = service.logWaterQuality(buildRequest(7.0, 6.5, 0), "user1");
        WaterQuality wq = (WaterQuality) result.get("waterQuality");

        assertThat(wq.isSafe()).isFalse();
        assertThat(wq.getSafetyReason()).contains("Turbidity");
    }
}
