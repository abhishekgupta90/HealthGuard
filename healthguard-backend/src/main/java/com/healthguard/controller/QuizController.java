package com.healthguard.controller;

import com.healthguard.dto.request.QuizSubmitRequest;
import com.healthguard.repository.UserRepository;
import com.healthguard.service.QuizService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/quiz")
@RequiredArgsConstructor
@Tag(name = "Daily Quiz", description = "Health quiz for XP")
public class QuizController {

    private final QuizService quizService;
    private final UserRepository userRepo;

    @GetMapping("/today")
    public ResponseEntity<?> today() { return ResponseEntity.ok(quizService.getTodayQuiz()); }

    @PostMapping("/submit")
    public ResponseEntity<?> submit(@RequestBody QuizSubmitRequest req,
                                     @AuthenticationPrincipal UserDetails ud) {
        var user = userRepo.findByEmail(ud.getUsername()).orElseThrow();
        return ResponseEntity.ok(quizService.submitQuiz(req, user.getId()));
    }
}
