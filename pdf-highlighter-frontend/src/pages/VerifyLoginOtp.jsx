import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import {
  ShieldCheck,
  Mail,
  ArrowRight,
  ArrowLeft
} from "lucide-react";

import ThemeToggle from "../components/ThemeToggle";
import "../styles/auth.css";
import "../styles/verifyLoginOtp.css";

const VerifyLoginOtp = () => {

  const navigate = useNavigate();

  const email = sessionStorage.getItem("pendingLoginEmail");

  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Verify OTP
  const handleVerifyOtp = async (e) => {

    e.preventDefault();

    setError("");
    setSuccess("");

    if (!email) {
      setError("Login session not found. Please login again.");
      return;
    }

    if (otp.length !== 6) {
      setError("Please enter the 6-digit OTP.");
      return;
    }

    setLoading(true);

    try {

      const response = await fetch(
        "http://localhost:8080/api/auth/verify-login-otp",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email: email,
            otp: otp
          })
        }
      );

      // Read backend response as text
      const responseText = await response.text();

      // Support both JSON and plain-text responses
      let data;

      try {
        data = responseText
          ? JSON.parse(responseText)
          : null;
      } catch {
        data = responseText;
      }

      // Handle backend errors
      if (!response.ok) {

        const errorMessage =
          typeof data === "string"
            ? data
            : data?.message || "OTP verification failed. Please try again.";

        throw new Error(errorMessage);

      }

      // Save session only after successful OTP verification
      const session = {
        id: data.id,
        name: data.name,
        email: data.email,
        role: data.role
      };

      localStorage.setItem(
        "currentUser",
        JSON.stringify(session)
      );

      // Remove temporary login information
      sessionStorage.removeItem("pendingLoginEmail");

      setSuccess("OTP verified successfully! Redirecting...");

      // Navigate to Dashboard
      setTimeout(() => {
        navigate("/dashboard");
      }, 1000);

    } catch (err) {

      console.error("OTP Verification Error:", err);

      setError(
        err.message === "Failed to fetch"
          ? "Unable to connect to server. Please check your backend."
          : err.message
      );

    } finally {

      setLoading(false);

    }

  };

  // Redirect if user opens OTP page directly
  if (!email) {

    return (

      <div className="auth-page">

        <div className="verify-error-card">

          <ShieldCheck size={40} />

          <h2>Login Session Not Found</h2>

          <p>
            Your login session is missing or expired.
            Please sign in again.
          </p>

          <Link to="/login">
            Back to Login
          </Link>

        </div>

      </div>

    );

  }

  return (

    <div className="auth-page">

      {/* Theme Toggle */}
      <div className="auth-theme">
        <ThemeToggle />
      </div>

      <div className="verify-otp-container">

        <div className="verify-otp-card">

          {/* Security Icon */}
          <div className="verify-icon">
            <ShieldCheck size={38} />
          </div>

          <h2>Two-Factor Authentication</h2>

          <p className="verify-description">
            We've sent a 6-digit verification code
            to your registered email address.
          </p>

          {/* Registered Email */}
          <div className="verify-email">

            <Mail size={18} />

            <span>{email}</span>

          </div>

          {/* OTP Form */}
          <form onSubmit={handleVerifyOtp}>

            <div className="otp-input-group">

              <label>Enter Verification Code</label>

              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="000000"
                maxLength={6}
                value={otp}
                onChange={(e) => {

                  const value = e.target.value.replace(/\D/g, "");

                  setOtp(value);
                  setError("");
                  setSuccess("");

                }}
                required
              />

            </div>

            {/* Error Message */}
            {error && (

              <div className="otp-error">
                {error}
              </div>

            )}

            {/* Success Message */}
            {success && (

              <div className="otp-success">
                {success}
              </div>

            )}

            {/* Verify Button */}
            <button
              type="submit"
              className="verify-otp-button"
              disabled={loading || otp.length !== 6}
            >

              {loading
                ? "Verifying..."
                : "Verify & Continue"
              }

              {!loading && <ArrowRight size={18} />}

            </button>

          </form>

          {/* Back to Login */}
          <div className="verify-back-link">

            <Link
              to="/login"
              onClick={() => {
                sessionStorage.removeItem("pendingLoginEmail");
              }}
            >

              <ArrowLeft size={17} />

              Back to Login

            </Link>

          </div>

          {/* Expiry Information */}
          <div className="otp-expiry-info">

            Your OTP expires in 5 minutes.

          </div>

        </div>

      </div>

    </div>

  );

};

export default VerifyLoginOtp;