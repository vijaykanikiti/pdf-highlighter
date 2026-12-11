// Import useState hook for managing component state
import { useState } from "react";

// Import Link for page navigation and useNavigate for programmatic navigation
import { Link, useNavigate } from "react-router-dom";

// Import icons used in the login interface
import {
  FileText,
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight
} from "lucide-react";

// Import Google OAuth component for Google authentication
import { GoogleLogin } from "@react-oauth/google";

// Import theme toggle component and authentication page styles
import ThemeToggle from "../components/ThemeToggle";
import "../styles/auth.css";

// Login component handles user authentication and login verification
const Login = () => {

  // Initialize navigation function for redirecting users between pages
  const navigate = useNavigate();

  // Manage password visibility, login loading, and Google login loading states
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  // Store email and password entered by the user
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  // Store error messages generated during authentication
  const [error, setError] = useState("");

  // Save authenticated user information in local storage and navigate to dashboard
  const saveUserSession = (user) => {

    // Create a session object containing essential user information
    const session = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    // Store the logged-in user's session information in local storage
    localStorage.setItem(
      "currentUser",
      JSON.stringify(session)
    );

    // Redirect the authenticated user to the dashboard
    navigate("/dashboard");

  };

  // Handle changes in the email and password input fields
  const handleChange = (e) => {

    // Update the corresponding form field using its input name
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });

  };

  // Handle email and password authentication with OTP verification
  const handleLogin = async (e) => {

    // Prevent the browser from refreshing when the form is submitted
    e.preventDefault();

    // Clear previous errors and enable the login loading state
    setError("");
    setLoading(true);

    try {

      // Remove any previously stored pending login email
      sessionStorage.removeItem("pendingLoginEmail");

      // Send login credentials to the Spring Boot authentication API
      const response = await fetch(
        "http://localhost:8080/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            email: formData.email.trim(),
            password: formData.password
          })
        }
      );

      // Convert the API response into JSON format
      const data = await response.json().catch(() => null);

      // Handle unsuccessful login responses from the backend
      if (!response.ok) {

        throw new Error(
          typeof data === "string"
            ? data
            : "Invalid email or password."
        );

      }

      // Temporarily store the email for the OTP verification process
      sessionStorage.setItem(
        "pendingLoginEmail",
        data.email
      );

      // Redirect the user to OTP verification
      // The user session is not created until OTP verification is completed
      navigate("/verify-login-otp");

    } catch (err) {

      // Log authentication errors for debugging
      console.error("Login error:", err);

      // Display an appropriate message for server connection or login errors
      setError(
        err.message === "Failed to fetch"
          ? "Unable to connect to server. Please check your backend."
          : err.message
      );

    } finally {

      // Reset the login loading state after the request completes
      setLoading(false);

    }

  };

  // Handle successful Google OAuth authentication
  const handleGoogleSuccess = async (credentialResponse) => {

    // Clear previous errors and enable Google login loading state
    setError("");
    setGoogleLoading(true);

    try {

      // Retrieve the Google ID token from the authentication response
      const idToken = credentialResponse.credential;

      // Validate that the Google ID token is available
      if (!idToken) {
        throw new Error("Google ID token not received.");
      }

      // Send the Google ID token to the Spring Boot backend for verification
      const response = await fetch(
        "http://localhost:8080/api/auth/google",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            idToken: idToken
          })
        }
      );

      // Handle unsuccessful Google authentication responses
      if (!response.ok) {

        const errorMessage = await response.text();

        throw new Error(
          errorMessage || "Google login failed."
        );

      }

      // Convert the successful backend response into user information
      const user = await response.json();

      // Clear any previously stored pending email verification data
      sessionStorage.removeItem("pendingLoginEmail");

      // Save the authenticated Google user session
      // Google login does not require the separate OTP verification step
      saveUserSession(user);

    } catch (err) {

      // Log Google authentication errors for debugging
      console.error("Google Login Error:", err);

      // Display an appropriate error message to the user
      setError(
        err.message === "Failed to fetch"
          ? "Unable to connect to server. Please check your backend."
          : err.message
      );

    } finally {

      // Reset Google login loading state after authentication completes
      setGoogleLoading(false);

    }

  };

  // Handle unsuccessful Google OAuth authentication attempts
  const handleGoogleError = () => {

    // Display an error message when Google login fails
    setError("Google login failed. Please try again.");

  };

  return (

    <div className="auth-page">

      {/* Theme toggle button for switching between light and dark modes */}
      <div className="auth-theme">
        <ThemeToggle />
      </div>

      <div className="auth-container">

        {/* LEFT SECTION: Displays application branding and login benefits */}
        <div className="auth-left">

          {/* Application logo and brand name */}
          <div className="auth-brand">

            <FileText size={35} />

            <h2>
              PDF<span>Manager</span>
            </h2>

          </div>

          {/* Welcome message for returning users */}
          <h1>Welcome Back!</h1>

          <p>
            Your smart workspace for reading PDFs,
            highlighting important information
            and managing notes.
          </p>

          {/* Display the main benefits of the PDF management application */}
          <div className="auth-benefits">

            <div>✓ Smart PDF Reading</div>
            <div>✓ Easy Text Highlighting</div>
            <div>✓ Organized Notes</div>
            <div>✓ AI-Powered Summaries</div>

          </div>

        </div>

        {/* RIGHT SECTION: Contains the login form and authentication options */}
        <div className="auth-right">

          <div className="auth-form-container">

            {/* Login heading and instructions */}
            <div className="auth-heading">

              <h2>Sign In</h2>

              <p>
                Enter your account details to continue.
              </p>

            </div>

            {/* EMAIL AND PASSWORD LOGIN FORM */}
            <form onSubmit={handleLogin}>

              {/* Email input field */}
              <div className="auth-input-group">

                <label>Email Address</label>

                <div className="auth-input-wrapper">

                  <Mail size={19} />

                  <input
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />

                </div>

              </div>

              {/* Password input field with visibility toggle */}
              <div className="auth-input-group">

                <label>Password</label>

                <div className="auth-input-wrapper">

                  <Lock size={19} />

                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />

                  {/* Button allows users to show or hide their password */}
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() =>
                      setShowPassword(!showPassword)
                    }
                  >

                    {/* Display the appropriate icon based on password visibility */}
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}

                  </button>

                </div>

              </div>

              {/* Login preferences and password recovery navigation */}
              <div className="auth-options">

                <label className="remember-label">

                  <input type="checkbox" />

                  Remember me

                </label>

                {/* Navigate to the forgot password page */}
                <Link to="/forgot-password">
                  Forgot Password?
                </Link>

              </div>

              {/* Display authentication error messages when available */}
              {error && (
                <div className="auth-error">
                  {error}
                </div>
              )}

              {/* Submit login credentials to the backend */}
              <button
                className="auth-submit-btn"
                type="submit"
                disabled={loading || googleLoading}
              >

                {/* Display loading text while credentials are being verified */}
                {loading ? "Verifying Credentials..." : "Sign In"}

                {/* Display the arrow icon when login is not loading */}
                {!loading && <ArrowRight size={18} />}

              </button>

            </form>

            {/* DIVIDER: Separates normal login from Google authentication */}
            <div className="google-login-divider">
              <span>OR CONTINUE WITH</span>
            </div>

            {/* GOOGLE LOGIN: Provides authentication through Google OAuth */}
            <div className="google-login-container">

              {/* Display loading information during Google authentication */}
              {googleLoading ? (

                <p>Signing in with Google...</p>

              ) : (

                // Render Google login button and configure authentication callbacks
                <GoogleLogin
                  onSuccess={handleGoogleSuccess}
                  onError={handleGoogleError}
                  theme="outline"
                  size="large"
                  shape="rectangular"
                  text="continue_with"
                  width="320"
                />

              )}

            </div>

            {/* REGISTRATION: Provide navigation for users without an account */}
            <div className="auth-switch">

              Don't have an account?

              <Link to="/register">
                Create Account
              </Link>

            </div>

            {/* BACK HOME: Navigate users to the application's landing page */}
            <div className="auth-back-home">

              <Link to="/">
                ← Back to Home
              </Link>

            </div>

          </div>

        </div>

      </div>

    </div>

  );

};

// Export Login component for use in application routing
export default Login;