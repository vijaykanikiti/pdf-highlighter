package com.pdfmanager.entity;

// Import LocalDateTime to manage OTP expiration date and time
import java.time.LocalDateTime;

// Import JPA annotations for entity mapping and database operations
import jakarta.persistence.*;

// Marks this class as a JPA entity mapped to a database table
@Entity

// Specifies the database table name as "password_reset_tokens"
@Table(name = "password_reset_tokens")
public class PasswordResetToken {

    // Primary key of the password reset token table
    // Automatically generates a unique ID for each record
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Stores the email address associated with the password reset request
    // nullable = false makes the email mandatory
    // unique = true prevents duplicate email entries
    @Column(nullable = false, unique = true)
    private String email;

    // Stores the hashed OTP instead of storing the original OTP
    // nullable = false ensures this field cannot be empty
    @Column(nullable = false)
    private String otpHash;

    // Stores the date and time when the OTP expires
    // nullable = false makes the expiry time mandatory
    @Column(nullable = false)
    private LocalDateTime expiryTime;

    // Stores the number of incorrect OTP verification attempts
    // Default value is 0
    @Column(nullable = false)
    private int attempts = 0;

    // Indicates whether the OTP has been successfully verified
    // Default value is false
    @Column(nullable = false)
    private boolean verified = false;

    // Default constructor required by JPA
    public PasswordResetToken() {
    }

    // Returns the unique token ID
    public Long getId() {
        return id;
    }

    // Sets the token ID
    public void setId(Long id) {
        this.id = id;
    }

    // Returns the email address associated with the reset request
    public String getEmail() {
        return email;
    }

    // Sets the email address
    public void setEmail(String email) {
        this.email = email;
    }

    // Returns the hashed OTP value
    public String getOtpHash() {
        return otpHash;
    }

    // Sets the hashed OTP value
    public void setOtpHash(String otpHash) {
        this.otpHash = otpHash;
    }

    // Returns the OTP expiration date and time
    public LocalDateTime getExpiryTime() {
        return expiryTime;
    }

    // Sets the OTP expiration date and time
    public void setExpiryTime(LocalDateTime expiryTime) {
        this.expiryTime = expiryTime;
    }

    // Returns the number of OTP verification attempts
    public int getAttempts() {
        return attempts;
    }

    // Updates the number of OTP verification attempts
    public void setAttempts(int attempts) {
        this.attempts = attempts;
    }

    // Returns whether the OTP has been successfully verified
    // Uses isVerified() because the field is boolean
    public boolean isVerified() {
        return verified;
    }

    // Updates the OTP verification status
    public void setVerified(boolean verified) {
        this.verified = verified;
    }
}