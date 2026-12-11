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

/**
 * Service class responsible for handling user authentication operations.
 * Contains business logic for registration, normal login, and Google OAuth login.
 */
@Service
public class AuthService {

    // Repository used to perform user-related database operations.
    private final UserRepository userRepository;

    // Encoder used to securely hash passwords before storing them.
    private final BCryptPasswordEncoder passwordEncoder;

    // Verifier used to validate Google OAuth ID tokens.
    private final GoogleIdTokenVerifier googleIdTokenVerifier;

    /**
     * Initializes the authentication service with its required dependencies.
     *
     * @param userRepository Repository for accessing user records.
     * @param googleIdTokenVerifier Verifier for Google authentication tokens.
     */
    public AuthService(
            UserRepository userRepository,
            GoogleIdTokenVerifier googleIdTokenVerifier) {

        this.userRepository = userRepository;
        this.googleIdTokenVerifier = googleIdTokenVerifier;

        // Initialize BCrypt password encoder for password hashing and verification.
        this.passwordEncoder = new BCryptPasswordEncoder();
    }

    /**
     * Registers a new user account.
     *
     * @param user User information received from the registration request.
     * @return The saved user record.
     */
    public User registerUser(User user) {

        // Prevent registration when the email address is already in use.
        if (userRepository.existsByEmail(user.getEmail())) {
            throw new RuntimeException("Email already registered");
        }

        // Hash the user's password before storing it in the database.
        user.setPassword(passwordEncoder.encode(user.getPassword()));

        // Assign the default USER role to newly registered accounts.
        user.setRole("USER");

        // Save the registered user in the database.
        return userRepository.save(user);
    }

    /**
     * Authenticates a user using email and password credentials.
     *
     * @param email User's registered email address.
     * @param password Password provided during login.
     * @return The authenticated user record.
     */
    public User loginUser(String email, String password) {

        // Search for a user account using the supplied email address.
        Optional<User> optionalUser =
                userRepository.findByEmail(email);

        // Reject the login if no account exists for the supplied email.
        if (optionalUser.isEmpty()) {
            throw new RuntimeException("Invalid email or password");
        }

        // Retrieve the user record returned by the repository.
        User user = optionalUser.get();

        // Compare the entered password with the stored BCrypt password hash.
        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new RuntimeException("Invalid email or password");
        }

        // Return the user after successful credential validation.
        return user;
    }

    /**
     * Authenticates a user through Google OAuth.
     * Existing users are retrieved, while new Google users are registered.
     *
     * @param idTokenString Google ID token received from the frontend.
     * @return The existing or newly created user record.
     */
    public User googleLogin(String idTokenString) {

        try {

            // Verify the Google ID token using the configured token verifier.
            GoogleIdToken googleIdToken =
                    googleIdTokenVerifier.verify(idTokenString);

            // Reject the request if Google token verification fails.
            if (googleIdToken == null) {
                throw new RuntimeException("Invalid Google ID token");
            }

            // Extract account information from the verified Google token.
            GoogleIdToken.Payload payload =
                    googleIdToken.getPayload();

            // Ensure that Google has verified the account's email address.
            if (!Boolean.TRUE.equals(payload.getEmailVerified())) {
                throw new RuntimeException("Google email is not verified");
            }

            // Retrieve the email and display name from the Google account.
            String email = payload.getEmail();

            String name = (String) payload.get("name");

            // Reject authentication if the Google account does not provide an email.
            if (email == null || email.isBlank()) {
                throw new RuntimeException("Google email not found");
            }

            // Check whether a user with this Google email already exists.
            Optional<User> existingUser =
                    userRepository.findByEmail(email);

            // Return the existing account if the email is already registered.
            if (existingUser.isPresent()) {

                return existingUser.get();

            }

            // Create a new user record for a first-time Google login.
            User newUser = new User();

            // Set the Google account name, using a default if the name is unavailable.
            newUser.setName(
                    name != null && !name.isBlank()
                            ? name
                            : "Google User"
            );

            // Assign the verified Google email to the new user.
            newUser.setEmail(email);

            // Generate a random password for the Google-created account.
            String randomPassword = UUID.randomUUID().toString();

            // Hash the generated password before storing it.
            newUser.setPassword(
                    passwordEncoder.encode(randomPassword)
            );

            // Assign the default USER role to the new Google account.
            newUser.setRole("USER");

            // Save the newly created Google user in the MySQL database.
            return userRepository.save(newUser);

        } catch (GeneralSecurityException | IOException e) {

            // Convert Google token verification errors into a runtime exception.
            throw new RuntimeException(
                    "Google authentication failed",
                    e
            );

        }
    }
}