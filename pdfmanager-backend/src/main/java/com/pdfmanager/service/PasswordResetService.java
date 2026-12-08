package com.pdfmanager.service;

import java.security.SecureRandom;
import java.time.LocalDateTime;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.pdfmanager.entity.PasswordResetToken;
import com.pdfmanager.entity.User;
import com.pdfmanager.repository.PasswordResetRepository;
import com.pdfmanager.repository.UserRepository;

@Service
public class PasswordResetService {

    @Autowired
    private PasswordResetRepository resetRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private EmailService emailService;

    private final BCryptPasswordEncoder passwordEncoder =
            new BCryptPasswordEncoder();

    private static final SecureRandom RANDOM = new SecureRandom();

    // STEP 1: Generate and send OTP
    @Transactional
    public void sendOtp(String email) {

        email = email.trim().toLowerCase();

        // Check whether user exists
        User user = userRepository.findByEmail(email).orElse(null);

        // Do not reveal whether an email is registered
        if (user == null) {
            return;
        }

        // Generate 6-digit OTP
        String otp = String.format("%06d",
                RANDOM.nextInt(1000000));

        // Create OTP record
        PasswordResetToken token = resetRepository
                .findByEmail(email)
                .orElse(new PasswordResetToken());

        token.setEmail(email);
        token.setOtpHash(passwordEncoder.encode(otp));
        token.setExpiryTime(LocalDateTime.now().plusMinutes(5));
        token.setAttempts(0);
        token.setVerified(false);

        resetRepository.save(token);

        // Send OTP through Gmail
        emailService.sendOtpEmail(email, otp);
    }

    // STEP 2: Verify OTP
    @Transactional(noRollbackFor = RuntimeException.class)
    public void verifyOtp(String email, String otp) {

        email = email.trim().toLowerCase();

        PasswordResetToken token = resetRepository
                .findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("Invalid or expired OTP"));

        // Check expiry
        if (LocalDateTime.now().isAfter(token.getExpiryTime())) {
            resetRepository.delete(token);
            throw new RuntimeException("OTP has expired. Request a new OTP.");
        }

        // Check maximum attempts
        if (token.getAttempts() >= 5) {
            resetRepository.delete(token);
            throw new RuntimeException("Too many attempts. Request a new OTP.");
        }

        // Check OTP
        if (!passwordEncoder.matches(otp, token.getOtpHash())) {

            token.setAttempts(token.getAttempts() + 1);

            resetRepository.save(token);

            if (token.getAttempts() >= 5) {
                resetRepository.delete(token);
                throw new RuntimeException(
                        "Maximum OTP attempts reached. Request a new OTP.");
            }

            throw new RuntimeException("Incorrect OTP");
        }

        // Mark OTP as verified
        token.setVerified(true);

        resetRepository.save(token);
    }

    // STEP 3: Reset password
    @Transactional
    public void resetPassword(String email, String newPassword) {

        email = email.trim().toLowerCase();

        if (newPassword == null || newPassword.length() < 8) {
            throw new RuntimeException(
                    "Password must contain at least 8 characters");
        }

        PasswordResetToken token = resetRepository
                .findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("Please verify your OTP first"));

        // Check whether OTP was verified
        if (!token.isVerified()) {
            throw new RuntimeException("Please verify your OTP first");
        }

        // Check expiry again
        if (LocalDateTime.now().isAfter(token.getExpiryTime())) {
            resetRepository.delete(token);
            throw new RuntimeException("OTP verification has expired");
        }

        // Find user
        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User account not found"));

        // Update encrypted password
        user.setPassword(passwordEncoder.encode(newPassword));

        userRepository.save(user);

        // Delete OTP after successful reset
        resetRepository.delete(token);
    }
}