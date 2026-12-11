package com.pdfmanager.dto;

// DTO class used to receive password reset details from the frontend.
public class ResetPasswordRequest {

    // Stores the email address of the user requesting a password reset.
    private String email;

    // Stores the new password provided by the user.
    private String newPassword;

    // Default constructor.
    // Used by Spring to create an object when converting JSON data into this DTO.
    public ResetPasswordRequest() {
    }

    // Returns the user's email address.
    public String getEmail() {
        return email;
    }

    // Sets the user's email address.
    public void setEmail(String email) {
        this.email = email;
    }

    // Returns the new password.
    public String getNewPassword() {
        return newPassword;
    }

    // Sets the new password.
    public void setNewPassword(String newPassword) {
        this.newPassword = newPassword;
    }
}