package com.healthguard.dto.response;

import lombok.*;
import com.healthguard.model.User;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class AuthResponse {
    private String token;
    private String type;
    private String id;
    private String name;
    private String email;
    private User.Role role;
    private String location;
    private String message;
}
