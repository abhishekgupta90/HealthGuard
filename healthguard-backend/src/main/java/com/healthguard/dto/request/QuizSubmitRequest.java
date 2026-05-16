package com.healthguard.dto.request;

import lombok.Data;
import java.util.List;

@Data
public class QuizSubmitRequest {
    private String quizId;
    private List<Answer> answers;

    @Data
    public static class Answer {
        private String questionId;
        private String selectedOption;
    }
}
