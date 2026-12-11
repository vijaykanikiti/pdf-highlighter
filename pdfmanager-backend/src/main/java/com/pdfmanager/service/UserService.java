package com.pdfmanager.service;

// Import Spring annotation to mark this class as a service component.
import org.springframework.stereotype.Service;

// Import DTO class to receive profile update details from the frontend.
import com.pdfmanager.dto.ProfileUpdateRequest;

// Import User entity representing the user table in the database.
import com.pdfmanager.entity.User;

// Import repository to perform database operations on users.
import com.pdfmanager.repository.UserRepository;

// Marks this class as a Spring service component.
// Spring automatically creates and manages its object.
@Service
public class UserService {

    // Repository used to access and update user records in the database.
    private final UserRepository userRepository;

    // Constructor injection: Spring provides the UserRepository object.
    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // Retrieves a user's profile using their ID.
    public User getUserProfile(Long id) {

        // Searches for the user by ID.
        // If the user does not exist, throws a RuntimeException.
        return userRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));
    }

    // Updates the user's profile details, such as name and email.
    public User updateUserProfile(
            Long id,
            ProfileUpdateRequest request) {

        // Retrieve the existing user profile using the provided ID.
        User user = getUserProfile(id);

        // Check whether the name is null or contains only blank spaces.
        // If invalid, stop the update and display an error message.
        if (request.getName() == null ||
                request.getName().trim().isEmpty()) {
            throw new RuntimeException("Name is required");
        }

        // Check whether the email is null or contains only blank spaces.
        // If invalid, stop the update and display an error message.
        if (request.getEmail() == null ||
                request.getEmail().trim().isEmpty()) {
            throw new RuntimeException("Email is required");
        }

        // Remove unnecessary spaces from the beginning and end of the email.
        String email = request.getEmail().trim();

        // Check whether another user is already registered with this email.
        // The current user's ID is excluded from this check.
        if (userRepository.existsByEmailAndIdNot(email, id)) {
            throw new RuntimeException("Email already registered");
        }

        // Update the user's name after removing unnecessary spaces.
        user.setName(request.getName().trim());

        // Update the user's email with the trimmed email address.
        user.setEmail(email);

        // Save the updated user details in the database.
        // Returns the updated User object.
        return userRepository.save(user);
    }
}