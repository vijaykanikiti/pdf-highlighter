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

  // Provides navigation after successful OTP verification.
  const navigate = useNavigate();

  // Retrieves the email address temporarily stored during the login process.
  const email = sessionStorage.getItem("pendingLoginEmail");

  // Manages OTP input, loading status, and verification messages.
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Verifies the OTP entered by the user to complete two-factor authentication.
  const handleVerifyOtp = async (e) => {

    // Prevents the browser from refreshing the page during form submission.
    e.preventDefault();

    // Clears previous messages before starting a new verification request.
    setError("");
    setSuccess("");

    // Checks whether a pending login email exists in session storage.
    if (!email) {
      setError("Login session not found. Please login again.");
      return;
    }

    // Validates that the entered OTP contains exactly six digits.
    if (otp.length !== 6) {
      setError("Please enter the 6-digit OTP.");
      return;
    }

    // Enables the loading state while the backend verifies the OTP.
    setLoading(true);

    try {

      // Sends the user's email and OTP to the Spring Boot verification API.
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

      // Reads the backend response as text to support different response formats.
      const responseText = await response.text();

      // Supports both JSON and plain-text responses from the backend.
      let data;

      try {
        data = responseText
          ? JSON.parse(responseText)
          : null;
      } catch {
        // Uses the original response text when it is not valid JSON.
        data = responseText;
      }

      // Handles unsuccessful OTP verification responses from the backend.
      if (!response.ok) {

        const errorMessage =
          typeof data === "string"
            ? data
            : data?.message || "OTP verification failed. Please try again.";

        throw new Error(errorMessage);

      }

      // Creates the authenticated user session using the backend response.
      const session = {
        id: data.id,
        name: data.name,
        email: data.email,
        role: data.role
      };

      // Stores the authenticated user information in local storage.
      // This happens only after successful OTP verification.
      localStorage.setItem(
        "currentUser",
        JSON.stringify(session)
      );

      // Removes temporary login information after authentication is completed.
      sessionStorage.removeItem("pendingLoginEmail");

      // Displays a success message before redirecting to the dashboard.
      setSuccess("OTP verified successfully! Redirecting...");

      // Redirects the authenticated user to the dashboard after one second.
      setTimeout(() => {
        navigate("/dashboard");
      }, 1000);

    } catch (err) {

      // Logs OTP verification errors for debugging purposes.
      console.error("OTP Verification Error:", err);

      // Displays a suitable message for network or backend errors.
      setError(
        err.message === "Failed to fetch"
          ? "Unable to connect to server. Please check your backend."
          : err.message
      );

    } finally {

      // Resets the loading state after the verification request completes.
      setLoading(false);

    }

  };

  // Prevents direct access to the OTP page without a pending login session.
  if (!email) {

    return (

      <div className="auth-page">

        <div className="verify-error-card">

          {/* Displays a security icon for the missing session message. */}
          <ShieldCheck size={40} />

          <h2>Login Session Not Found</h2>

          <p>
            Your login session is missing or expired.
            Please sign in again.
          </p>

          {/* Redirects the user to the login page to start a new session. */}
          <Link to="/login">
            Back to Login
          </Link>

        </div>

      </div>

    );

  }

  return (

    <div className="auth-page">

      {/* Provides the application theme switching option. */}
      <div className="auth-theme">
        <ThemeToggle />
      </div>

      <div className="verify-otp-container">

        <div className="verify-otp-card">

          {/* Displays the security icon for two-factor authentication. */}
          <div className="verify-icon">
            <ShieldCheck size={38} />
          </div>

          <h2>Two-Factor Authentication</h2>

          <p className="verify-description">
            We've sent a 6-digit verification code
            to your registered email address.
          </p>

          {/* Displays the email address associated with the pending login. */}
          <div className="verify-email">

            <Mail size={18} />

            <span>{email}</span>

          </div>

          {/* OTP FORM: Collects the verification code and submits it to the backend. */}
          <form onSubmit={handleVerifyOtp}>

            <div className="otp-input-group">

              <label>Enter Verification Code</label>

              {/* Accepts numeric OTP input and limits it to six digits. */}
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                placeholder="000000"
                maxLength={6}
                value={otp}
                onChange={(e) => {

                  // Removes non-numeric characters from the OTP input.
                  const value = e.target.value.replace(/\D/g, "");

                  // Updates the OTP and clears previous messages.
                  setOtp(value);
                  setError("");
                  setSuccess("");

                }}
                required
              />

            </div>

            {/* Displays an error message when OTP verification fails. */}
            {error && (

              <div className="otp-error">
                {error}
              </div>

            )}

            {/* Displays a success message after successful OTP verification. */}
            {success && (

              <div className="otp-success">
                {success}
              </div>

            )}

            {/* Submits the OTP and prevents repeated submission while processing. */}
            <button
              type="submit"
              className="verify-otp-button"
              disabled={loading || otp.length !== 6}
            >

              {/* Updates the button text based on the verification status. */}
              {loading
                ? "Verifying..."
                : "Verify & Continue"
              }

              {!loading && <ArrowRight size={18} />}

            </button>

          </form>

          {/* Provides an option to return to the login page. */}
          <div className="verify-back-link">

            <Link
              to="/login"
              onClick={() => {

                // Clears the temporary email when the user cancels verification.
                sessionStorage.removeItem("pendingLoginEmail");

              }}
            >

              <ArrowLeft size={17} />

              Back to Login

            </Link>

          </div>

          {/* Informs the user about the OTP validity period. */}
          <div className="otp-expiry-info">

            Your OTP expires in 5 minutes.

          </div>

        </div>

      </div>

    </div>

  );

};

export default VerifyLoginOtp;