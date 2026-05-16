package com.healthguard.service;

import com.healthguard.exception.*;
import com.healthguard.model.Reward;
import com.healthguard.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class RewardService {

    private final RewardRepository rewardRepo;
    private final UserGameProfileRepository profileRepo;

    public List<Reward> getAvailableRewards() { return rewardRepo.findByActiveTrue(); }

    public Map<String, Object> redeemReward(String rewardId, String userId) {
        var reward = rewardRepo.findById(rewardId)
                .orElseThrow(() -> new ResourceNotFoundException("Reward not found: " + rewardId));

        var profile = profileRepo.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Game profile not found"));

        if (profile.getTotalXP() < reward.getXpCost()) {
            throw new InsufficientXpException("Not enough XP. Required: " + reward.getXpCost()
                    + ", Available: " + profile.getTotalXP());
        }

        if (profile.getRewardsRedeemed().contains(rewardId)) {
            return Map.of("message", "Reward already redeemed", "reward", reward);
        }

        profile.setTotalXP(profile.getTotalXP() - reward.getXpCost());
        profile.getRewardsRedeemed().add(rewardId);
        profileRepo.save(profile);

        reward.setRedeemedCount(reward.getRedeemedCount() + 1);
        rewardRepo.save(reward);

        log.info("User {} redeemed reward '{}' for {} XP", userId, reward.getTitle(), reward.getXpCost());
        return Map.of(
                "reward", reward,
                "couponCode", reward.getCouponCode(),
                "remainingXP", profile.getTotalXP(),
                "message", "🎁 Reward redeemed! Your coupon: " + reward.getCouponCode()
        );
    }
}
