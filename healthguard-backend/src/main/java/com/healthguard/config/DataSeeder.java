package com.healthguard.config;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.healthguard.model.*;
import com.healthguard.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepo;
    private final BadgeRepository badgeRepo;
    private final MissionRepository missionRepo;
    private final RewardRepository rewardRepo;
    private final QuizRepository quizRepo;
    private final UserGameProfileRepository profileRepo;
    private final PasswordEncoder passwordEncoder;
    private final ObjectMapper objectMapper;

    @Override
    public void run(String... args) throws Exception {
        seedDemoUsers();
        seedBadges();
        seedMissions();
        seedRewards();
        seedTodayQuiz();
        log.info("HealthGuard seed data loaded — app is ready at http://localhost:8080");
    }

    private void seedDemoUsers() {
        if (userRepo.count() > 0) return;
        var admin  = User.builder().name("Health Officer Admin").email("admin@healthguard.in").password(passwordEncoder.encode("admin123")).role(User.Role.ADMIN).location("Bhopal HQ").build();
        var member = User.builder().name("Ramesh Kumar").email("ramesh@example.com").password(passwordEncoder.encode("secure123")).role(User.Role.COMMUNITY_MEMBER).location("Bhopal - Zone 3").build();
        var doctor = User.builder().name("Dr. Priya Sharma").email("doctor@healthguard.in").password(passwordEncoder.encode("doctor123")).role(User.Role.DOCTOR).location("Bhopal - City Hospital").build();
        userRepo.saveAll(List.of(admin, member, doctor));
        profileRepo.save(UserGameProfile.builder().userId(member.getId()).streak(UserGameProfile.Streak.builder().build()).build());
        log.info("Demo users seeded: admin@healthguard.in/admin123 | ramesh@example.com/secure123 | doctor@healthguard.in/doctor123");
    }

    private void seedBadges() throws Exception {
        if (badgeRepo.count() > 0) return;
        var json = objectMapper.readTree(new ClassPathResource("seed-data.json").getInputStream());
        json.get("badges").forEach(n -> badgeRepo.save(Badge.builder().badgeId(n.get("badgeId").asText()).name(n.get("name").asText()).icon(n.get("icon").asText()).description(n.get("description").asText()).condition(n.get("condition").asText()).category(n.get("category").asText()).xpReward(n.get("xpReward").asInt()).build()));
        log.info("Seeded {} badges", badgeRepo.count());
    }

    private void seedMissions() throws Exception {
        if (missionRepo.count() > 0) return;
        var json = objectMapper.readTree(new ClassPathResource("seed-data.json").getInputStream());
        json.get("missions").forEach(n -> missionRepo.save(Mission.builder().missionId(n.get("missionId").asText()).type(n.get("type").asText()).title(n.get("title").asText()).description(n.get("description").asText()).condition(n.get("condition").asText()).actionKey(n.get("actionKey").asText()).targetCount(n.get("targetCount").asInt()).xpReward(n.get("xpReward").asInt()).active(n.get("active").asBoolean()).build()));
        log.info("Seeded {} missions", missionRepo.count());
    }

    private void seedRewards() throws Exception {
        if (rewardRepo.count() > 0) return;
        var json = objectMapper.readTree(new ClassPathResource("seed-data.json").getInputStream());
        json.get("rewards").forEach(n -> rewardRepo.save(Reward.builder().rewardId(n.get("rewardId").asText()).title(n.get("title").asText()).description(n.get("description").asText()).partnerName(n.get("partnerName").asText()).couponCode(n.get("couponCode").asText()).xpCost(n.get("xpCost").asInt()).totalStock(n.get("totalStock").asInt()).redeemedCount(0).active(true).build()));
        log.info("Seeded {} rewards", rewardRepo.count());
    }

    private void seedTodayQuiz() throws Exception {
        var today = LocalDate.now();
        if (quizRepo.findByDate(today).isPresent()) return;
        var questions = new ArrayList<Quiz.Question>();
        var main  = objectMapper.readTree(new ClassPathResource("seed-data.json").getInputStream());
        main.get("quizzes").get(0).get("questions").forEach(q -> questions.add(buildQuestion(q)));
        var extra = objectMapper.readTree(new ClassPathResource("quiz-questions-extra.json").getInputStream());
        extra.forEach(q -> questions.add(buildQuestion(q)));
        quizRepo.save(Quiz.builder().quizId("quiz_"+today).date(today).title("HealthGuard Daily Health Quiz — "+today).questions(questions).build());
        log.info("Today's quiz seeded with {} questions", questions.size());
    }

    private Quiz.Question buildQuestion(JsonNode q) {
        var opts = new ArrayList<String>();
        q.get("options").forEach(o -> opts.add(o.asText()));
        return Quiz.Question.builder().questionId(q.get("questionId").asText()).question(q.get("question").asText()).options(opts).correctAnswer(q.get("correctAnswer").asText()).explanation(q.get("explanation").asText()).category(q.has("category")?q.get("category").asText():"general").build();
    }
}
