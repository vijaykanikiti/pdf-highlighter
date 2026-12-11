package com.pdfmanager.dto;

// DTO class used to receive profile update details from the frontend.
public class ProfileUpdateRequest {

    // Stores the updated name of the user.
    private String name;

    // Stores the updated email address of the user.
    private String email;

    // Default constructor.
    // Used by Spring to create an object when converting JSON data into this DTO.
    public ProfileUpdateRequest() {
    }

    // Returns the user's name.
    public String getName() {
        return name;
    }

    // Sets the user's name.
    public void setName(String name) {
        this.name = name;
    }

    // Returns the user's email address.
    public String getEmail() {
        return email;
    }

    // Sets the user's email address.
    public void setEmail(String email) {
        this.email = email;
    }
}