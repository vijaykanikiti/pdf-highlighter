package com.pdfmanager.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.pdfmanager.dto.ForgotPasswordRequest;
import com.pdfmanager.dto.VerifyOtpRequest;
import com.pdfmanager.dto.ResetPasswordRequest;
import com.pdfmanager.service.PasswordResetService;

@RestController
@RequestMapping("/api/password")
@CrossOrigin(origins = "http://localhost:5173")
public class PasswordResetController {

    @Autowired
    private PasswordResetService passwordResetService;

    // STEP 1: Send OTP
    @PostMapping("/forgot")
    public ResponseEntity<?> forgotPassword(
            @RequestBody ForgotPasswordRequest request) {

        try {
            if (request.getEmail() == null ||
                    request.getEmail().isBlank()) {

                return ResponseEntity.badRequest()
                        .body(Map.of("message", "Email is required"));
            }

            passwordResetService.sendOtp(request.getEmail());

            return ResponseEntity.ok(
                    Map.of("message",
                    "If an account exists for this email, an OTP has been sent."));

        } catch (Exception e) {

            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("message",
                    "Unable to send OTP. Please try again later."));
        }
    }

    // STEP 2: Verify OTP
    @PostMapping("/verify")
    public ResponseEntity<?> verifyOtp(
            @RequestBody VerifyOtpRequest request) {

        try {
            if (request.getEmail() == null ||
                    request.getEmail().isBlank() ||
                    request.getOtp() == null ||
                    request.getOtp().isBlank()) {

                return ResponseEntity.badRequest()
                        .body(Map.of("message",
                        "Email and OTP are required"));
            }

            passwordResetService.verifyOtp(
                    request.getEmail(),
                    request.getOtp()
            );

            return ResponseEntity.ok(
                    Map.of("message", "OTP verified successfully"));

        } catch (RuntimeException e) {

            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }

    // STEP 3: Reset Password
    @PostMapping("/reset")
    public ResponseEntity<?> resetPassword(
            @RequestBody ResetPasswordRequest request) {

        try {
            if (request.getEmail() == null ||
                    request.getEmail().isBlank() ||
                    request.getNewPassword() == null ||
                    request.getNewPassword().isBlank()) {

                return ResponseEntity.badRequest()
                        .body(Map.of("message",
                        "Email and new password are required"));
            }

            passwordResetService.resetPassword(
                    request.getEmail(),
                    request.getNewPassword()
            );

            return ResponseEntity.ok(
                    Map.of("message",
                    "Password reset successfully. Please login."));

        } catch (RuntimeException e) {

            return ResponseEntity.badRequest()
                    .body(Map.of("message", e.getMessage()));
        }
    }
}