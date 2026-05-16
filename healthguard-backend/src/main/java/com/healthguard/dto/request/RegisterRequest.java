package com.healthguard.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;
import com.healthguard.model.User;

@Data
public class RegisterRequest {
    @NotBlank(message = "Name is required")
    private String name;

    @NotBlank @Email(message = "Valid email is required")
    private String email;

    @NotBlank @Size(min = 6, message = "Password must be at least 6 characters")
    private String password;

    private User.Role role;
    private String location;
    private String phone;
}
