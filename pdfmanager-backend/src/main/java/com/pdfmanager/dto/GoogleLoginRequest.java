package com.pdfmanager.dto;

/**
 * Data Transfer Object (DTO) used to receive the Google OAuth
 * ID token from the frontend during Google authentication.
 */
public class GoogleLoginRequest {

    // Stores the ID token received from Google after user authentication.
    private String idToken;

    // Default constructor used during JSON request deserialization.
    public GoogleLoginRequest() {
    }

    /**
     * Creates a Google login request with the provided ID token.
     *
     * @param idToken Google OAuth ID token.
     */
    public GoogleLoginRequest(String idToken) {
        this.idToken = idToken;
    }

    // Returns the Google OAuth ID token.
    public String getIdToken() {
        return idToken;
    }

    // Sets the Google OAuth ID token received from the frontend.
    public void setIdToken(String idToken) {
        this.idToken = idToken;
    }
}