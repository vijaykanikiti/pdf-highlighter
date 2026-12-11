package com.pdfmanager.dto;

// DTO class used to receive OTP verification details from the frontend.
public class VerifyOtpRequest {

    // Stores the user's registered email address.
    private String email;

    // Stores the OTP entered by the user for verification.
    private String otp;

    // Default constructor.
    // Used by Spring to create an object when converting JSON data into this DTO.
    public VerifyOtpRequest() {
    }

    // Returns the user's email address.
    public String getEmail() {
        return email;
    }

    // Sets the user's email address.
    public void setEmail(String email) {
        this.email = email;
    }

    // Returns the OTP entered by the user.
    public String getOtp() {
        return otp;
    }

    // Sets the OTP value.
    public void setOtp(String otp) {
        this.otp = otp;
    }
}