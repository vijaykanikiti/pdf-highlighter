package com.pdfmanager.controller;

// Import HTTP status codes and ResponseEntity to handle API responses
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

// Import Spring annotations for REST API development
import org.springframework.web.bind.annotation.*;

// Import DTO class for receiving updated profile information
import com.pdfmanager.dto.ProfileUpdateRequest;

// Import User entity to access user details
import com.pdfmanager.entity.User;

// Import service class containing user-related business logic
import com.pdfmanager.service.UserService;

// Marks this class as a REST controller to handle HTTP requests
@RestController

// Defines the base URL for all user-related API endpoints
@RequestMapping("/api/users")

// Allows the React frontend running on port 5173 to access these APIs
@CrossOrigin(origins = "http://localhost:5173")
public class UserController {

    // Declare UserService to handle user-related operations
    private final UserService userService;

    // Constructor injection to initialize the UserService dependency
    public UserController(UserService userService) {
        this.userService = userService;
    }

    // Get the profile details of a specific user
    // Handles GET requests to /api/users/{id}
    @GetMapping("/{id}")
    public ResponseEntity<?> getProfile(
            // Extracts the user ID from the URL
            @PathVariable Long id) {

        try {
            // Calls the service layer to retrieve the user's profile
            User user = userService.getUserProfile(id);

            // Returns HTTP 200 (OK) with the user profile details
            return ResponseEntity.ok(user);

        } catch (RuntimeException e) {
            // Returns HTTP 404 (NOT FOUND) if the user does not exist
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());
        }
    }

    // Update the profile details of an existing user
    // Handles PUT requests to /api/users/{id}
    @PutMapping("/{id}")
    public ResponseEntity<?> updateProfile(
            // Extracts the user ID from the URL
            @PathVariable Long id,

            // Receives updated profile information from the frontend
            @RequestBody ProfileUpdateRequest request) {

        try {
            // Calls the service layer to update the user's profile
            User updatedUser =
                    userService.updateUserProfile(id, request);

            // Returns HTTP 200 (OK) with the updated user details
            return ResponseEntity.ok(updatedUser);

        } catch (RuntimeException e) {
            // Returns HTTP 400 (BAD REQUEST) if the profile update fails
            return ResponseEntity.badRequest()
                    .body(e.getMessage());
        }
    }
}