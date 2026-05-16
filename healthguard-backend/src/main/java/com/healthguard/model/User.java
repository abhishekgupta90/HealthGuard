package com.healthguard.model;

import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

/**
 * User entity — supports ADMIN, COMMUNITY_MEMBER, and DOCTOR roles.
 */
@Document(collection = "users")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class User {

    @Id
    private String id;

    @NonNull
    private String name;

    @Indexed(unique = true)
    @NonNull
    private String email;

    @NonNull
    private String password;

    @Builder.Default
    private Role role = Role.COMMUNITY_MEMBER;

    private String location;

    private String phone;

    @Builder.Default
    private boolean active = true;

    @CreatedDate
    private LocalDateTime createdAt;

    public enum Role {
        ADMIN, COMMUNITY_MEMBER, DOCTOR
    }
}
