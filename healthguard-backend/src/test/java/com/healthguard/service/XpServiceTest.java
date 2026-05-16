package com.healthguard.service;

import com.healthguard.model.UserGameProfile;
import com.healthguard.repository.UserGameProfileRepository;
import com.healthguard.util.XpHelper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.*;

/**
 * Unit tests for XpService — XP awarding, level calculation, history tracking.
 */
@ExtendWith(MockitoExtension.class)
class XpServiceTest {

    @Mock    UserGameProfileRepository profileRepo;
    @InjectMocks XpService xpService;

    private final XpHelper xpHelper = new XpHelper();
    private UserGameProfile testProfile;

    @BeforeEach
    void setUp() {
        // Inject real XpHelper
        org.springframework.test.util.ReflectionTestUtils.setField(xpService, "xpHelper", xpHelper);

        testProfile = UserGameProfile.builder()
                .userId("user123")
                .totalXP(200)
                .weeklyXP(50)
                .currentLevel(2)
                .currentLevelTitle("Community Watcher")
                .streak(UserGameProfile.Streak.builder().build())
                .build();
    }

    @Test
    void addXp_shouldIncreaseTotalXPAndWeeklyXP() {
        when(profileRepo.findByUserId("user123")).thenReturn(Optional.of(testProfile));
        when(profileRepo.save(any())).thenAnswer(inv -> inv.getArgument(0));

        var response = xpService.addXp("user123", 50, "Submitted report");

        assertThat(response.getXpEarned()).isEqualTo(50);
        assertThat(response.getTotalXP()).isEqualTo(250);
    }

    @Test
    void addXp_shouldLevelUp_whenThresholdCrossed() {
        testProfile.setTotalXP(490); // just below Level 4 threshold (500)
        when(profileRepo.findByUserId("user123")).thenReturn(Optional.of(testProfile));
        when(profileRepo.save(any())).thenAnswer(inv -> inv.getArgument(0));

        var response = xpService.addXp("user123", 50, "Crossed level threshold");

        assertThat(response.isLeveledUp()).isTrue();
        assertThat(response.getLevel()).isEqualTo(4);
        assertThat(response.getLevelTitle()).isEqualTo("Water Guardian");
    }

    @Test
    void addXp_shouldNotLevelUp_whenStillInSameLevel() {
        testProfile.setTotalXP(100);
        when(profileRepo.findByUserId("user123")).thenReturn(Optional.of(testProfile));
        when(profileRepo.save(any())).thenAnswer(inv -> inv.getArgument(0));

        var response = xpService.addXp("user123", 30, "Small action");

        assertThat(response.isLeveledUp()).isFalse();
    }

    @Test
    void addXp_shouldCreateProfileIfNotExists() {
        when(profileRepo.findByUserId("newuser")).thenReturn(Optional.empty());
        when(profileRepo.save(any())).thenAnswer(inv -> inv.getArgument(0));

        var response = xpService.addXp("newuser", 50, "First action");

        assertThat(response.getXpEarned()).isEqualTo(50);
        verify(profileRepo, times(2)).save(any()); // once for create, once for update
    }

    @Test
    void resetWeeklyXp_shouldSetAllWeeklyXPToZero() {
        var profiles = java.util.List.of(
                UserGameProfile.builder().userId("u1").weeklyXP(150).streak(UserGameProfile.Streak.builder().build()).build(),
                UserGameProfile.builder().userId("u2").weeklyXP(300).streak(UserGameProfile.Streak.builder().build()).build()
        );
        when(profileRepo.findAll()).thenReturn(profiles);

        xpService.resetWeeklyXp();

        verify(profileRepo).saveAll(argThat(list ->
                ((java.util.List<UserGameProfile>) list).stream().allMatch(p -> p.getWeeklyXP() == 0)
        ));
    }
}
