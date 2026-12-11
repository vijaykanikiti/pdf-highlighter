package com.pdfmanager.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.pdfmanager.entity.User;

/**
 * Repository interface for performing database operations on User entities.
 * Extends JpaRepository to provide built-in CRUD operations.
 */
public interface UserRepository extends JpaRepository<User, Long> {

    /**
     * Finds a user account using its email address.
     *
     * @param email Email address to search for.
     * @return An Optional containing the matching user, if found.
     */
    Optional<User> findByEmail(String email);

    /**
     * Checks whether a user account already exists with the given email.
     *
     * @param email Email address to check.
     * @return true if the email exists; otherwise, false.
     */
    boolean existsByEmail(String email);

    /**
     * Checks whether an email belongs to another user,
     * excluding the user with the specified ID.
     *
     * @param email Email address to check.
     * @param id User ID to exclude from the search.
     * @return true if another user has the email; otherwise, false.
     */
    boolean existsByEmailAndIdNot(String email, Long id);
}