package com.healthguard.service;

import com.healthguard.dto.request.QuizSubmitRequest;
import com.healthguard.exception.ResourceNotFoundException;
import com.healthguard.model.Quiz;
import com.healthguard.repository.QuizRepository;
import com.healthguard.util.XpHelper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class QuizService {

    private final QuizRepository quizRepo;
    private final XpService xpService;
    private final BadgeService badgeService;

    public Quiz getTodayQuiz() {
        return quizRepo.findByDate(LocalDate.now())
                .orElseThrow(() -> new ResourceNotFoundException("No quiz available for today"));
    }

    public Map<String, Object> submitQuiz(QuizSubmitRequest req, String userId) {
        var quiz = quizRepo.findById(req.getQuizId())
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found"));

        int correct = 0;
        for (var answer : req.getAnswers()) {
            quiz.getQuestions().stream()
                    .filter(q -> q.getQuestionId().equals(answer.getQuestionId()))
                    .findFirst()
                    .ifPresent(q -> {
                        if (q.getCorrectAnswer().equals(answer.getSelectedOption())) {
                            // counted below via stream
                        }
                    });
        }
        // Recount correctly
        correct = (int) req.getAnswers().stream()
                .filter(a -> quiz.getQuestions().stream()
                        .anyMatch(q -> q.getQuestionId().equals(a.getQuestionId())
                                && q.getCorrectAnswer().equals(a.getSelectedOption())))
                .count();

        int xpEarned = XpHelper.XP_COMPLETE_QUIZ;
        boolean perfect = correct == quiz.getQuestions().size();
        if (perfect) xpEarned += XpHelper.XP_QUIZ_PERFECT;

        var xp = xpService.addXp(userId, xpEarned, "Completed daily health quiz");
        var badge = badgeService.checkAndAwardBadges(userId);

        return Map.of(
                "score", correct,
                "totalQuestions", quiz.getQuestions().size(),
                "xpEarned", xpEarned,
                "perfect", perfect,
                "badgeUnlocked", Optional.ofNullable(badge).orElse(""),
                "xpDetails", xp
        );
    }
}
