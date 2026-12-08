package com.pdfmanager.service;

import org.springframework.stereotype.Service;

import com.pdfmanager.dto.ProfileUpdateRequest;
import com.pdfmanager.entity.User;
import com.pdfmanager.repository.UserRepository;

@Service
public class UserService {

    private final UserRepository userRepository;

    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // Get user profile
    public User getUserProfile(Long id) {

        return userRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));
    }

    // Update user profile
    public User updateUserProfile(
            Long id,
            ProfileUpdateRequest request) {

        User user = getUserProfile(id);

        if (request.getName() == null ||
                request.getName().trim().isEmpty()) {
            throw new RuntimeException("Name is required");
        }

        if (request.getEmail() == null ||
                request.getEmail().trim().isEmpty()) {
            throw new RuntimeException("Email is required");
        }

        String email = request.getEmail().trim();

        if (userRepository.existsByEmailAndIdNot(email, id)) {
            throw new RuntimeException("Email already registered");
        }

        user.setName(request.getName().trim());
        user.setEmail(email);

        return userRepository.save(user);
    }
}