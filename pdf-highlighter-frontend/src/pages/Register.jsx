import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  FileText,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  CheckCircle2,
  Circle
} from "lucide-react";

import ThemeToggle from "../components/ThemeToggle";
import "../styles/auth.css";

const Register = () => {

  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  // Password validation conditions
  const passwordRules = {
    minLength: formData.password.length >= 6,
    hasLetter: /[A-Za-z]/.test(formData.password),
    hasNumber: /[0-9]/.test(formData.password)
  };

  const isPasswordValid =
    passwordRules.minLength &&
    passwordRules.hasLetter &&
    passwordRules.hasNumber;

  // Handle input changes
  const handleChange = (e) => {

    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });

    setError("");

  };

  // Handle registration
  const handleRegister = async (e) => {

    e.preventDefault();

    setError("");

    // Check password length
    if (!passwordRules.minLength) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    // Check alphabet
    if (!passwordRules.hasLetter) {
      setError("Password must contain at least one letter.");
      return;
    }

    // Check number
    if (!passwordRules.hasNumber) {
      setError("Password must contain at least one number.");
      return;
    }

    // Check password match
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {

      setLoading(true);

      const response = await fetch(
        "http://localhost:8080/api/auth/register",
        {
          method: "POST",

          headers: {
            "Content-Type": "application/json"
          },

          body: JSON.stringify({
            name: formData.name.trim(),
            email: formData.email.trim(),
            password: formData.password
          })
        }
      );

      if (!response.ok) {

        const errorText = await response.text();

        throw new Error(
          errorText || "Registration failed. Please try again."
        );

      }

      alert("Registration successful! Please login.");

      navigate("/login");

    } catch (err) {

      console.error("Registration error:", err);

      setError(
        err.message === "Failed to fetch"
          ? "Unable to connect to server. Please check your backend."
          : err.message
      );

    } finally {

      setLoading(false);

    }

  };

  // Password rule indicator
  const PasswordRule = ({ valid, text }) => {

    return (
      <div className={`password-rule ${valid ? "valid" : ""}`}>

        {valid ? (
          <CheckCircle2 size={14} />
        ) : (
          <Circle size={14} />
        )}

        <span>{text}</span>

      </div>
    );

  };

  return (

    <div className="auth-page">

      <div className="auth-theme">
        <ThemeToggle />
      </div>

      <div className="auth-container">

        {/* LEFT SECTION */}

        <div className="auth-left">

          <div className="auth-brand">

            <FileText size={35} />

            <h2>
              PDF<span>Manager</span>
            </h2>

          </div>

          <h1>
            Start Your Smart
            <br />
            PDF Journey
          </h1>

          <p>
            Create your account and organize your
            documents, highlights and notes in
            one convenient workspace.
          </p>

          <div className="auth-benefits">

            <div>✓ Upload PDF Documents</div>
            <div>✓ Highlight Important Text</div>
            <div>✓ Manage Your Notes</div>
            <div>✓ Generate Smart Summaries</div>

          </div>

        </div>


        {/* RIGHT SECTION */}

        <div className="auth-right">

          <div className="auth-form-container">

            <div className="auth-heading">

              <h2>Create Account</h2>

              <p>
                Fill in your details to get started.
              </p>

            </div>

            <form onSubmit={handleRegister}>

              {/* FULL NAME */}

              <div className="auth-input-group">

                <label>Full Name</label>

                <div className="auth-input-wrapper">

                  <User size={19} />

                  <input
                    type="text"
                    name="name"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                  />

                </div>

              </div>


              {/* EMAIL */}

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


              {/* PASSWORD */}

              <div className="auth-input-group">

                <label>Password</label>

                <div className="auth-input-wrapper">

                  <Lock size={19} />

                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Create password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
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

              </div>


              {/* CONFIRM PASSWORD */}

              <div className="auth-input-group">

                <label>Confirm Password</label>

                <div className="auth-input-wrapper">

                  <Lock size={19} />

                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    placeholder="Confirm password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                  >

                    {showConfirmPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}

                  </button>

                </div>

              </div>


              {/* TERMS */}

              <div className="terms-checkbox">

                <input type="checkbox" required />

                <span>
                  I agree to the Terms and Conditions
                  and Privacy Policy.
                </span>

              </div>


              {/* ERROR MESSAGE */}

              {error && (
                <div className="auth-error">
                  {error}
                </div>
              )}


              {/* REGISTER BUTTON */}

              <button
                className="auth-submit-btn"
                type="submit"
                disabled={loading}
              >

                {loading ? "Creating Account..." : "Create Account"}

                {!loading && <ArrowRight size={18} />}

              </button>

            </form>


            {/* LOGIN LINK */}

            <div className="auth-switch">

              Already have an account?

              <Link to="/login">
                Sign In
              </Link>

            </div>


            {/* HOME LINK */}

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

export default Register;