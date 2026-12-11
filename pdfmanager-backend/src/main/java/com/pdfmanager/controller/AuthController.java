package com.pdfmanager.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.pdfmanager.entity.User;
import com.pdfmanager.dto.LoginRequest;
import com.pdfmanager.dto.GoogleLoginRequest;
import com.pdfmanager.service.AuthService;

/**
 * REST controller responsible for handling user authentication APIs.
 * Provides endpoints for registration, email/password login, and Google login.
 */
@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    // Service layer that handles authentication and user-related business logic.
    private final AuthService authService;

    // Constructor injection to provide the authentication service dependency.
    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    /**
     * Registers a new user account.
     *
     * @param user User details received from the frontend.
     * @return HTTP 201 if registration succeeds, or HTTP 400 if registration fails.
     */
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User user) {

        try {

            // Delegate user registration to the authentication service.
            User savedUser = authService.registerUser(user);

            // Return the newly registered user with a Created status.
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(savedUser);

        } catch (RuntimeException e) {

            // Return the registration error message with a Bad Request status.
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(e.getMessage());
        }
    }

    /**
     * Authenticates a user using their email address and password.
     *
     * @param request Login credentials received from the frontend.
     * @return HTTP 200 with user details if login succeeds, or HTTP 401 if it fails.
     */
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {

        try {

            // Validate the supplied email and password through the service layer.
            User user = authService.loginUser(
                    request.getEmail(),
                    request.getPassword()
            );

            // Return the authenticated user's details.
            return ResponseEntity.ok(user);

        } catch (RuntimeException e) {

            // Return an Unauthorized response when authentication fails.
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(e.getMessage());
        }
    }

    /**
     * Authenticates a user using a Google OAuth ID token.
     *
     * @param request Google login request containing the ID token.
     * @return HTTP 200 with user details if login succeeds, or an appropriate error status.
     */
    @PostMapping("/google")
    public ResponseEntity<?> googleLogin(
            @RequestBody GoogleLoginRequest request) {

        try {

            // Check whether the Google ID token is present and not empty.
            if (request.getIdToken() == null ||
                    request.getIdToken().isBlank()) {

                // Reject the request if the Google ID token is missing.
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("Google ID token is required");
            }

            // Delegate Google token verification and login processing to the service.
            User user = authService.googleLogin(
                    request.getIdToken()
            );

            // Return the authenticated user's details.
            return ResponseEntity.ok(user);

        } catch (RuntimeException e) {

            // Return an Unauthorized response if Google authentication fails.
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(e.getMessage());
        }
    }
}