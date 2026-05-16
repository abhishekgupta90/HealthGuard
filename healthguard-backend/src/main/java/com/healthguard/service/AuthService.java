package com.healthguard.service;

import com.healthguard.dto.request.LoginRequest;
import com.healthguard.dto.request.RegisterRequest;
import com.healthguard.dto.response.AuthResponse;
import com.healthguard.exception.UnauthorizedException;
import com.healthguard.model.User;
import com.healthguard.repository.UserRepository;
import com.healthguard.security.JwtTokenProvider;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Lazy;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

/**
 * Handles user registration and JWT authentication.
 * Uses @Lazy on AuthenticationManager to break circular dependency with SecurityConfig.
 */
@Service
@Slf4j
public class AuthService {

    private final UserRepository userRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtProvider;
    private final UserDetailsService userDetailsService;
    private final EmailService emailService;
    private final XpService xpService;
    private final AuthenticationManager authManager;

    @Autowired
    public AuthService(UserRepository userRepo, PasswordEncoder passwordEncoder,
                       JwtTokenProvider jwtProvider, UserDetailsService userDetailsService,
                       EmailService emailService, XpService xpService,
                       @Lazy AuthenticationManager authManager) {
        this.userRepo = userRepo;
        this.passwordEncoder = passwordEncoder;
        this.jwtProvider = jwtProvider;
        this.userDetailsService = userDetailsService;
        this.emailService = emailService;
        this.xpService = xpService;
        this.authManager = authManager;
    }

    /** Register new user, create game profile, send welcome email, return JWT. */
    public AuthResponse register(RegisterRequest req) {
        if (userRepo.existsByEmail(req.getEmail()))
            throw new UnauthorizedException("Email already registered: " + req.getEmail());

        var role = req.getRole() != null ? req.getRole() : User.Role.COMMUNITY_MEMBER;
        var user = User.builder()
                .name(req.getName()).email(req.getEmail())
                .password(passwordEncoder.encode(req.getPassword()))
                .role(role).location(req.getLocation()).phone(req.getPhone())
                .createdAt(LocalDateTime.now()).build();
        userRepo.save(user);

        if (role == User.Role.COMMUNITY_MEMBER) xpService.getOrCreateProfile(user.getId());
        emailService.sendWelcomeEmail(user.getEmail(), user.getName());
        log.info("Registered: {} [{}]", user.getEmail(), role);

        var token = jwtProvider.generateToken(userDetailsService.loadUserByUsername(user.getEmail()));
        return AuthResponse.builder().token(token).type("Bearer").id(user.getId())
                .name(user.getName()).email(user.getEmail()).role(user.getRole())
                .location(user.getLocation()).message("Welcome to HealthGuard, " + user.getName() + "! 🎉").build();
    }

    /** Authenticate and return JWT. */
    public AuthResponse login(LoginRequest req) {
        try {
            authManager.authenticate(new UsernamePasswordAuthenticationToken(req.getEmail(), req.getPassword()));
        } catch (BadCredentialsException e) {
            throw new UnauthorizedException("Invalid email or password");
        }
        var user  = userRepo.findByEmail(req.getEmail()).orElseThrow(() -> new UnauthorizedException("User not found"));
        var token = jwtProvider.generateToken(userDetailsService.loadUserByUsername(req.getEmail()));
        log.info("Login: {}", user.getEmail());
        return AuthResponse.builder().token(token).type("Bearer").id(user.getId())
                .name(user.getName()).email(user.getEmail()).role(user.getRole())
                .location(user.getLocation()).message("Welcome back, " + user.getName() + "!").build();
    }
}
