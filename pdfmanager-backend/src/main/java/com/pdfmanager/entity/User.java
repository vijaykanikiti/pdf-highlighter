package com.pdfmanager.entity;

import java.time.LocalDateTime;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonProperty;

/**
 * Entity class representing a user account in the application.
 * Maps Java user objects to the "users" table in the database.
 */
@Entity
@Table(name = "users")
public class User {

    // Primary key of the user table, generated automatically by the database.
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Stores the user's full name. This field cannot be null.
    @Column(nullable = false)
    private String name;

    // Stores the user's email address. Each email must be unique.
    @Column(nullable = false, unique = true)
    private String email;

    // Prevents the password from being included in JSON responses.
    // The password can still be received during JSON requests.
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    @Column(nullable = false)
    private String password;

    // Defines the user's application role. Defaults to USER.
    private String role = "USER";

    // Stores the date and time when the user account is created.
    private LocalDateTime createdAt = LocalDateTime.now();

    // Default constructor required by JPA.
    public User() {
    }

    /**
     * Parameterized constructor for creating a user with basic details.
     *
     * @param name User's full name.
     * @param email User's email address.
     * @param password User's password.
     */
    public User(String name, String email, String password) {
        this.name = name;
        this.email = email;
        this.password = password;
        this.role = "USER";
        this.createdAt = LocalDateTime.now();
    }

    // Returns the unique user ID.
    public Long getId() {
        return id;
    }

    // Updates the user ID.
    public void setId(Long id) {
        this.id = id;
    }

    // Returns the user's full name.
    public String getName() {
        return name;
    }

    // Updates the user's full name.
    public void setName(String name) {
        this.name = name;
    }

    // Returns the user's email address.
    public String getEmail() {
        return email;
    }

    // Updates the user's email address.
    public void setEmail(String email) {
        this.email = email;
    }

    // Returns the user's password for internal application processing.
    public String getPassword() {
        return password;
    }

    // Updates the user's password.
    public void setPassword(String password) {
        this.password = password;
    }

    // Returns the user's assigned role.
    public String getRole() {
        return role;
    }

    // Updates the user's assigned role.
    public void setRole(String role) {
        this.role = role;
    }

    // Returns the account creation date and time.
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    // Updates the account creation date and time.
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}