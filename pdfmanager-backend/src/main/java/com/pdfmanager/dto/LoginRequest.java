package com.pdfmanager.dto;

/**
 * Data Transfer Object (DTO) used to receive user login credentials
 * from the frontend during email and password authentication.
 */
public class LoginRequest {

    // Stores the email address entered by the user.
    private String email;

    // Stores the password entered by the user.
    private String password;

    // Default constructor used during JSON request deserialization.
    public LoginRequest() {
    }

    // Returns the email address provided in the login request.
    public String getEmail() {
        return email;
    }

    // Sets the email address received from the frontend.
    public void setEmail(String email) {
        this.email = email;
    }

    // Returns the password provided in the login request.
    public String getPassword() {
        return password;
    }

    // Sets the password received from the frontend.
    public void setPassword(String password) {
        this.password = password;
    }
}