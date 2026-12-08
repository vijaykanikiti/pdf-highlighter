
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  FileText,
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight
} from "lucide-react";

import { GoogleLogin } from "@react-oauth/google";

import ThemeToggle from "../components/ThemeToggle";
import "../styles/auth.css";

const Login = () => {

  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const [error, setError] = useState("");

  // Save user session
  const saveUserSession = (user) => {

    const session = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role
    };

    localStorage.setItem(
      "currentUser",
      JSON.stringify(session)
    );

    navigate("/dashboard");

  };

  // Handle input changes
  const handleChange = (e) => {

    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });

  };

  // Normal Email and Password Login with 2FA
  const handleLogin = async (e) => {

    e.preventDefault();

    setError("");
    setLoading(true);

    try {

      // Remove any previous pending login
      sessionStorage.removeItem("pendingLoginEmail");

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

      const data = await response.json().catch(() => null);

      if (!response.ok) {

        throw new Error(
          typeof data === "string"
            ? data
            : "Invalid email or password."
        );

      }

      // Store email temporarily for OTP verification
      sessionStorage.setItem(
        "pendingLoginEmail",
        data.email
      );

      // Do not save user session yet.
      // User must verify OTP first.
      navigate("/verify-login-otp");

    } catch (err) {

      console.error("Login error:", err);

      setError(
        err.message === "Failed to fetch"
          ? "Unable to connect to server. Please check your backend."
          : err.message
      );

    } finally {

      setLoading(false);

    }

  };

  // Google OAuth Login WITHOUT OTP
  const handleGoogleSuccess = async (credentialResponse) => {

    setError("");
    setGoogleLoading(true);

    try {

      const idToken = credentialResponse.credential;

      if (!idToken) {
        throw new Error("Google ID token not received.");
      }

      // Send Google ID token to Spring Boot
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

      if (!response.ok) {

        const errorMessage = await response.text();

        throw new Error(
          errorMessage || "Google login failed."
        );

      }

      const user = await response.json();

      // Google Login directly saves session
      // No OTP verification required
      sessionStorage.removeItem("pendingLoginEmail");

      saveUserSession(user);

    } catch (err) {

      console.error("Google Login Error:", err);

      setError(
        err.message === "Failed to fetch"
          ? "Unable to connect to server. Please check your backend."
          : err.message
      );

    } finally {

      setGoogleLoading(false);

    }

  };

  // Google Login Failure
  const handleGoogleError = () => {

    setError("Google login failed. Please try again.");

  };

  return (

    <div className="auth-page">

      <div className="auth-theme">
        <ThemeToggle />
      </div>

      <div className="auth-container">

        {/* Left Section */}
        <div className="auth-left">

          <div className="auth-brand">

            <FileText size={35} />

            <h2>
              PDF<span>Manager</span>
            </h2>

          </div>

          <h1>Welcome Back!</h1>

          <p>
            Your smart workspace for reading PDFs,
            highlighting important information
            and managing notes.
          </p>

          <div className="auth-benefits">

            <div>✓ Smart PDF Reading</div>
            <div>✓ Easy Text Highlighting</div>
            <div>✓ Organized Notes</div>
            <div>✓ AI-Powered Summaries</div>

          </div>

        </div>

        {/* Right Section */}
        <div className="auth-right">

          <div className="auth-form-container">

            <div className="auth-heading">

              <h2>Sign In</h2>

              <p>
                Enter your account details to continue.
              </p>

            </div>

            {/* Email and Password Login */}
            <form onSubmit={handleLogin}>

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

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() =>
                      setShowPassword(!showPassword)
                    }
                  >

                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}

                  </button>

                </div>

              </div>

              <div className="auth-options">

                <label className="remember-label">

                  <input type="checkbox" />

                  Remember me

                </label>

                <Link to="/forgot-password">
                  Forgot Password?
                </Link>

              </div>

              {error && (
                <div className="auth-error">
                  {error}
                </div>
              )}

              <button
                className="auth-submit-btn"
                type="submit"
                disabled={loading || googleLoading}
              >

                {loading ? "Verifying Credentials..." : "Sign In"}

                {!loading && <ArrowRight size={18} />}

              </button>

            </form>

            {/* OR Divider */}
            <div className="google-login-divider">
              <span>OR CONTINUE WITH</span>
            </div>

            {/* Google Login WITHOUT OTP */}
            <div className="google-login-container">

              {googleLoading ? (

                <p>Signing in with Google...</p>

              ) : (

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

            {/* Registration */}
            <div className="auth-switch">

              Don't have an account?

              <Link to="/register">
                Create Account
              </Link>

            </div>

            {/* Back Home */}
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

export default Login;
