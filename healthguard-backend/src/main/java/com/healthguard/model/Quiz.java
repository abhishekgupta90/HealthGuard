package com.healthguard.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;
import java.util.List;

@Document(collection = "quizzes")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class Quiz {

    @Id private String quizId;
    private LocalDate date;
    private String title;
    private List<Question> questions;

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class Question {
        private String questionId;
        private String question;
        private List<String> options;
        private String correctAnswer;
        private String explanation;
        private String category;
    }
}
