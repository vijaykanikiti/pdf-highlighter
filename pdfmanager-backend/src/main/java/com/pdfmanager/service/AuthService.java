package com.pdfmanager.service;

import java.io.IOException;
import java.security.GeneralSecurityException;
import java.util.Optional;
import java.util.UUID;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import com.google.api.client.googleapis.auth.oauth2.GoogleIdToken;
import com.google.api.client.googleapis.auth.oauth2.GoogleIdTokenVerifier;

import com.pdfmanager.entity.User;
import com.pdfmanager.repository.UserRepository;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final BCryptPasswordEncoder passwordEncoder;
    private final GoogleIdTokenVerifier googleIdTokenVerifier;

    public AuthService(
            UserRepository userRepository,
            GoogleIdTokenVerifier googleIdTokenVerifier) {

        this.userRepository = userRepository;
        this.googleIdTokenVerifier = googleIdTokenVerifier;
        this.passwordEncoder = new BCryptPasswordEncoder();
    }

    // Registration API
    public User registerUser(User user) {

        if (userRepository.existsByEmail(user.getEmail())) {
            throw new RuntimeException("Email already registered");
        }

        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setRole("USER");

        return userRepository.save(user);
    }

    // Normal Email and Password Login
    public User loginUser(String email, String password) {

        Optional<User> optionalUser =
                userRepository.findByEmail(email);

        if (optionalUser.isEmpty()) {
            throw new RuntimeException("Invalid email or password");
        }

        User user = optionalUser.get();

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new RuntimeException("Invalid email or password");
        }

        return user;
    }

    // Google OAuth Login
    public User googleLogin(String idTokenString) {

        try {

            // Verify Google ID Token
            GoogleIdToken googleIdToken =
                    googleIdTokenVerifier.verify(idTokenString);

            if (googleIdToken == null) {
                throw new RuntimeException("Invalid Google ID token");
            }

            // Extract Google account information
            GoogleIdToken.Payload payload =
                    googleIdToken.getPayload();

            // Check verified email
            if (!Boolean.TRUE.equals(payload.getEmailVerified())) {
                throw new RuntimeException("Google email is not verified");
            }

            String email = payload.getEmail();

            String name = (String) payload.get("name");

            if (email == null || email.isBlank()) {
                throw new RuntimeException("Google email not found");
            }

            // Check existing user
            Optional<User> existingUser =
                    userRepository.findByEmail(email);

            if (existingUser.isPresent()) {

                return existingUser.get();

            }

            // Create new Google user
            User newUser = new User();

            newUser.setName(
                    name != null && !name.isBlank()
                            ? name
                            : "Google User"
            );

            newUser.setEmail(email);

            // Generate random password
            String randomPassword = UUID.randomUUID().toString();

            newUser.setPassword(
                    passwordEncoder.encode(randomPassword)
            );

            newUser.setRole("USER");

            // Save Google user in MySQL
            return userRepository.save(newUser);

        } catch (GeneralSecurityException | IOException e) {

            throw new RuntimeException(
                    "Google authentication failed",
                    e
            );

        }
    }
}