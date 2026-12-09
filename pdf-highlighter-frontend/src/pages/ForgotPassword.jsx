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

const API_URL = "http://localhost:8080/api/password";

function ForgotPassword() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // Password validation rules
  const passwordRules = {
    minLength: newPassword.length >= 6,
    hasLetter: /[A-Za-z]/.test(newPassword),
    hasNumber: /[0-9]/.test(newPassword),
  };

  const isPasswordValid =
    passwordRules.minLength &&
    passwordRules.hasLetter &&
    passwordRules.hasNumber;

  const passwordsMatch =
    confirmPassword.length > 0 &&
    newPassword === confirmPassword;

  // STEP 1: Send OTP
  const handleSendOtp = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(`${API_URL}/forgot`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to send OTP.");
      }

      setMessage(
        "If an account exists, an OTP has been sent. Please check your email."
      );

      setStep(2);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // STEP 2: Verify OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);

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

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "OTP verification failed.");
      }

      setMessage("OTP verified successfully!");
      setStep(3);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // STEP 3: Reset Password
  const handleResetPassword = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!isPasswordValid) {
      setError(
        "Password must contain at least 6 characters, one alphabet, and one number."
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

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

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Password reset failed.");
      }

      setMessage("Password reset successfully!");

      setTimeout(() => {
        navigate("/login");
      }, 1800);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Reusable password requirement indicator
  const PasswordRule = ({ valid, text }) => (
    <div className={`password-rule ${valid ? "valid" : ""}`}>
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

        <button
          type="button"
          className="forgot-back"
          onClick={() => navigate("/login")}
        >
          <ArrowLeft size={18} />
          Back to Login
        </button>

        <div className="forgot-logo">
          {step === 1 && <Mail size={30} />}
          {step === 2 && <ShieldCheck size={30} />}
          {step === 3 && <Lock size={30} />}
        </div>

        <h2>
          {step === 1 && "Forgot Password?"}
          {step === 2 && "Verify OTP"}
          {step === 3 && "Create New Password"}
        </h2>

        <p className="forgot-description">
          {step === 1 &&
            "Enter your registered email address to receive a password reset OTP."}

          {step === 2 &&
            `Enter the 6-digit OTP sent to ${email}.`}

          {step === 3 &&
            "Create a new password that meets all the requirements."}
        </p>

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

        {error && (
          <div className="forgot-error">
            {error}
          </div>
        )}

        {message && (
          <div className="forgot-success">
            {message}
          </div>
        )}

        {/* STEP 1: SEND OTP */}
        {step === 1 && (
          <form onSubmit={handleSendOtp}>
            <label>Email Address</label>

            <div className="forgot-input">
              <Mail size={19} />

              <input
                type="email"
                placeholder="Enter your registered email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <button
              type="submit"
              className="forgot-submit"
              disabled={loading}
            >
              {loading ? (
                <LoaderCircle className="loading-icon" size={19} />
              ) : (
                "Send OTP"
              )}
            </button>
          </form>
        )}

        {/* STEP 2: VERIFY OTP */}
        {step === 2 && (
          <form onSubmit={handleVerifyOtp}>
            <label>Enter OTP</label>

            <div className="forgot-input">
              <KeyRound size={19} />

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

            <button
              type="submit"
              className="forgot-submit"
              disabled={loading}
            >
              {loading ? (
                <LoaderCircle className="loading-icon" size={19} />
              ) : (
                "Verify OTP"
              )}
            </button>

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

        {/* STEP 3: RESET PASSWORDS */}
        {step === 3 && (
          <form onSubmit={handleResetPassword}>
            <label>New Password</label>

            <div className="forgot-input password-input-wrapper">
              <Lock size={19} />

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

            {/* PASSWORD REQUIREMENTS */}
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

            <button
              type="submit"
              className="forgot-submit"
              disabled={loading || !isPasswordValid || !passwordsMatch}
            >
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

        <div className="forgot-footer">
          PDF Highlighter & Notes Manager
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;