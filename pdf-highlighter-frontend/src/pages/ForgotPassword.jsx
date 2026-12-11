import { useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Mail,
  Lock,
  ShieldCheck,
  ArrowLeft,
  KeyRound,
  LoaderCircle,
  CheckCircle,
  Eye,
  EyeOff,
  Circle,
  CheckCircle2,
} from "lucide-react";

import "../styles/forgotPassword.css";

// Backend API endpoint for password recovery operations.
const API_URL = "http://localhost:8080/api/password";

function ForgotPassword() {
  // Provides navigation between the login page and password recovery page.
  const navigate = useNavigate();

  // Controls the current step in the three-step password recovery process.
  const [step, setStep] = useState(1);

  // Stores the user's email, OTP, and new password details.
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Controls visibility of the new password and confirmation password fields.
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Manages API loading status and displays success or error messages.
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Defines the password validation rules for the new password.
  const passwordRules = {
    minLength: newPassword.length >= 6,
    hasLetter: /[A-Za-z]/.test(newPassword),
    hasNumber: /[0-9]/.test(newPassword),
  };

  // Checks whether all password requirements are satisfied.
  const isPasswordValid =
    passwordRules.minLength &&
    passwordRules.hasLetter &&
    passwordRules.hasNumber;

  // Checks whether the new password and confirmation password match.
  const passwordsMatch =
    confirmPassword.length > 0 &&
    newPassword === confirmPassword;

  // STEP 1: Send OTP to the user's registered email address.
  const handleSendOtp = async (e) => {
    // Prevents the browser from refreshing the page on form submission.
    e.preventDefault();

    // Clears previous messages before starting a new request.
    setError("");
    setMessage("");

    // Validates that the user has entered an email address.
    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    try {
      // Enables the loading indicator while the API request is processing.
      setLoading(true);

      // Sends the email address to the backend to initiate password recovery.
      const response = await fetch(`${API_URL}/forgot`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      // Reads the response returned by the backend.
      const data = await response.json();

      // Handles unsuccessful responses from the password recovery API.
      if (!response.ok) {
        throw new Error(data.message || "Unable to send OTP.");
      }

      // Displays a confirmation message without revealing whether an account exists.
      setMessage(
        "If an account exists, an OTP has been sent. Please check your email."
      );

      // Moves the user to the OTP verification step.
      setStep(2);
    } catch (err) {
      // Displays the error returned by the backend or network request.
      setError(err.message);
    } finally {
      // Resets the loading state after the request completes.
      setLoading(false);
    }
  };

  // STEP 2: Verify the OTP entered by the user.
  const handleVerifyOtp = async (e) => {
    // Prevents the default browser form submission behavior.
    e.preventDefault();

    // Clears previous success and error messages.
    setError("");
    setMessage("");

    // Validates that the entered OTP contains exactly six digits.
    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    try {
      // Enables the loading indicator during OTP verification.
      setLoading(true);

      // Sends the email address and OTP to the backend for verification.
      const response = await fetch(`${API_URL}/verify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          otp,
        }),
      });

      // Reads the OTP verification response from the backend.
      const data = await response.json();

      // Displays an error if the backend rejects the OTP.
      if (!response.ok) {
        throw new Error(data.message || "OTP verification failed.");
      }

      // Confirms successful OTP verification to the user.
      setMessage("OTP verified successfully!");

      // Moves the user to the new password creation step.
      setStep(3);
    } catch (err) {
      // Displays the OTP verification error.
      setError(err.message);
    } finally {
      // Stops the loading indicator after verification completes.
      setLoading(false);
    }
  };

  // STEP 3: Reset the user's password after successful OTP verification.
  const handleResetPassword = async (e) => {
    // Prevents the browser from refreshing the page during submission.
    e.preventDefault();

    // Clears previous messages before validating the new password.
    setError("");
    setMessage("");

    // Ensures the new password satisfies all defined password requirements.
    if (!isPasswordValid) {
      setError(
        "Password must contain at least 6 characters, one alphabet, and one number."
      );
      return;
    }

    // Checks whether both password fields contain the same value.
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      // Enables the loading state while the password reset request is processing.
      setLoading(true);

      // Sends the verified email address and new password to the backend.
      const response = await fetch(`${API_URL}/reset`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          newPassword,
        }),
      });

      // Reads the password reset response from the backend.
      const data = await response.json();

      // Handles unsuccessful password reset responses.
      if (!response.ok) {
        throw new Error(data.message || "Password reset failed.");
      }

      // Displays a success message after the password is updated.
      setMessage("Password reset successfully!");

      // Redirects the user to the login page after a short delay.
      setTimeout(() => {
        navigate("/login");
      }, 1800);
    } catch (err) {
      // Displays the password reset error returned by the backend.
      setError(err.message);
    } finally {
      // Resets the loading state after the API request completes.
      setLoading(false);
    }
  };

  // Reusable component that visually indicates password requirement status.
  const PasswordRule = ({ valid, text }) => (
    <div className={`password-rule ${valid ? "valid" : ""}`}>
      {/* Displays a check icon when the requirement is satisfied. */}
      {valid ? (
        <CheckCircle2 size={15} />
      ) : (
        <Circle size={15} />
      )}
      <span>{text}</span>
    </div>
  );

  return (
    <div className="forgot-page">
      <div className="forgot-card">

        {/* Provides navigation back to the login page. */}
        <button
          type="button"
          className="forgot-back"
          onClick={() => navigate("/login")}
        >
          <ArrowLeft size={18} />
          Back to Login
        </button>

        {/* Displays an icon based on the current password recovery step. */}
        <div className="forgot-logo">
          {step === 1 && <Mail size={30} />}
          {step === 2 && <ShieldCheck size={30} />}
          {step === 3 && <Lock size={30} />}
        </div>

        {/* Updates the heading according to the current recovery step. */}
        <h2>
          {step === 1 && "Forgot Password?"}
          {step === 2 && "Verify OTP"}
          {step === 3 && "Create New Password"}
        </h2>

        {/* Displays instructions relevant to the current recovery step. */}
        <p className="forgot-description">
          {step === 1 &&
            "Enter your registered email address to receive a password reset OTP."}

          {step === 2 &&
            `Enter the 6-digit OTP sent to ${email}.`}

          {step === 3 &&
            "Create a new password that meets all the requirements."}
        </p>

        {/* Displays the three-step password recovery progress indicator. */}
        <div className="forgot-progress">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className={`progress-step ${
                step >= item ? "active" : ""
              }`}
            >
              {item}
            </div>
          ))}
        </div>

        {/* Displays an error message when validation or an API request fails. */}
        {error && (
          <div className="forgot-error">
            {error}
          </div>
        )}

        {/* Displays success or informational messages to the user. */}
        {message && (
          <div className="forgot-success">
            {message}
          </div>
        )}

        {/* STEP 1: Form for entering the registered email and requesting an OTP. */}
        {step === 1 && (
          <form onSubmit={handleSendOtp}>
            <label>Email Address</label>

            <div className="forgot-input">
              <Mail size={19} />

              {/* Collects the email address used for password recovery. */}
              <input
                type="email"
                placeholder="Enter your registered email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {/* Submits the email address to request a password reset OTP. */}
            <button
              type="submit"
              className="forgot-submit"
              disabled={loading}
            >
              {/* Displays a loading icon while the OTP request is processing. */}
              {loading ? (
                <LoaderCircle className="loading-icon" size={19} />
              ) : (
                "Send OTP"
              )}
            </button>
          </form>
        )}

        {/* STEP 2: Form for entering and verifying the six-digit OTP. */}
        {step === 2 && (
          <form onSubmit={handleVerifyOtp}>
            <label>Enter OTP</label>

            <div className="forgot-input">
              <KeyRound size={19} />

              {/* Accepts only numeric OTP input and limits it to six digits. */}
              <input
                type="text"
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                maxLength={6}
                inputMode="numeric"
                required
              />
            </div>

            {/* Submits the OTP for backend verification. */}
            <button
              type="submit"
              className="forgot-submit"
              disabled={loading}
            >
              {/* Shows a loading indicator while OTP verification is running. */}
              {loading ? (
                <LoaderCircle className="loading-icon" size={19} />
              ) : (
                "Verify OTP"
              )}
            </button>

            {/* Allows the user to return to the email entry step. */}
            <button
              type="button"
              className="forgot-secondary"
              onClick={() => {
                setStep(1);
                setOtp("");
                setError("");
                setMessage("");
              }}
            >
              Change Email
            </button>
          </form>
        )}

        {/* STEP 3: Form for creating and confirming the new password. */}
        {step === 3 && (
          <form onSubmit={handleResetPassword}>
            <label>New Password</label>

            <div className="forgot-input password-input-wrapper">
              <Lock size={19} />

              {/* Collects the new password and updates its validation state. */}
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  setError("");
                }}
                required
              />

              {/* Toggles visibility of the new password field. */}
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>

            {/* PASSWORD REQUIREMENTS: Displays live password validation results. */}
            <div className="password-requirements">
              <p>Password must contain:</p>

              <PasswordRule
                valid={passwordRules.minLength}
                text="At least 6 characters"
              />

              <PasswordRule
                valid={passwordRules.hasLetter}
                text="At least one alphabet (A-Z)"
              />

              <PasswordRule
                valid={passwordRules.hasNumber}
                text="At least one number (0-9)"
              />
            </div>

            <label>Confirm Password</label>

            <div className="forgot-input password-input-wrapper">
              <Lock size={19} />

              {/* Collects the confirmation password for matching validation. */}
              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setError("");
                }}
                required
              />

              {/* Toggles visibility of the confirmation password field. */}
              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
              >
                {showConfirmPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>

            {/* Displays whether the new password and confirmation password match. */}
            {confirmPassword.length > 0 && (
              <div
                className={`password-match ${
                  passwordsMatch ? "matched" : "not-matched"
                }`}
              >
                {passwordsMatch ? (
                  <>
                    <CheckCircle2 size={15} />
                    Passwords match
                  </>
                ) : (
                  <>
                    <Circle size={15} />
                    Passwords do not match
                  </>
                )}
              </div>
            )}

            {/* Submits the new password after all validation requirements are satisfied. */}
            <button
              type="submit"
              className="forgot-submit"
              disabled={loading || !isPasswordValid || !passwordsMatch}
            >
              {/* Displays a loading indicator while the password is being reset. */}
              {loading ? (
                <LoaderCircle className="loading-icon" size={19} />
              ) : (
                <>
                  <CheckCircle size={19} />
                  Reset Password
                </>
              )}
            </button>
          </form>
        )}

        {/* Displays the application name at the bottom of the recovery card. */}
        <div className="forgot-footer">
          PDF Highlighter & Notes Manager
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;