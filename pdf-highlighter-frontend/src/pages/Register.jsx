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

  // Navigation function used to redirect users after successful registration.
  const navigate = useNavigate();

  // Controls password visibility and registration loading state.
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Stores registration error messages for display in the form.
  const [error, setError] = useState("");

  // Stores the values entered by the user in the registration form.
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  // Defines the password requirements used for client-side validation.
  const passwordRules = {
    minLength: formData.password.length >= 6,
    hasLetter: /[A-Za-z]/.test(formData.password),
    hasNumber: /[0-9]/.test(formData.password)
  };

  // Checks whether all password requirements are satisfied.
  const isPasswordValid =
    passwordRules.minLength &&
    passwordRules.hasLetter &&
    passwordRules.hasNumber;

  // Updates the corresponding form field whenever the user enters a value.
  const handleChange = (e) => {

    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });

    // Clears the previous error when the user changes an input.
    setError("");

  };

  // Handles form submission and communicates with the backend registration API.
  const handleRegister = async (e) => {

    // Prevents the browser from reloading the page during form submission.
    e.preventDefault();

    setError("");

    // Validate that the password contains at least six characters.
    if (!passwordRules.minLength) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    // Validate that the password contains at least one alphabet.
    if (!passwordRules.hasLetter) {
      setError("Password must contain at least one letter.");
      return;
    }

    // Validate that the password contains at least one number.
    if (!passwordRules.hasNumber) {
      setError("Password must contain at least one number.");
      return;
    }

    // Ensure that the password and confirmation password match.
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {

      // Displays the loading state while the registration request is processing.
      setLoading(true);

      // Sends the registration details to the Spring Boot backend.
      const response = await fetch(
        "http://localhost:8080/api/auth/register",
        {
          method: "POST",

          // Specifies JSON as the request content type.
          headers: {
            "Content-Type": "application/json"
          },

          // Sends the user's name, email, and password to the backend.
          body: JSON.stringify({
            name: formData.name.trim(),
            email: formData.email.trim(),
            password: formData.password
          })
        }
      );

      // Handles unsuccessful responses returned by the backend.
      if (!response.ok) {

        const errorText = await response.text();

        throw new Error(
          errorText || "Registration failed. Please try again."
        );

      }

      // Displays a success message and redirects the user to the login page.
      alert("Registration successful! Please login.");

      navigate("/login");

    } catch (err) {

      // Logs registration errors for debugging purposes.
      console.error("Registration error:", err);

      // Displays a user-friendly message for server connection failures.
      setError(
        err.message === "Failed to fetch"
          ? "Unable to connect to server. Please check your backend."
          : err.message
      );

    } finally {

      // Resets the loading state after the registration request completes.
      setLoading(false);

    }

  };

  // Reusable component that visually indicates whether a password rule is satisfied.
  const PasswordRule = ({ valid, text }) => {

    return (
      <div className={`password-rule ${valid ? "valid" : ""}`}>

        {/* Displays a check icon for valid rules and a circle for incomplete rules. */}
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

      {/* Provides the application theme switching option. */}
      <div className="auth-theme">
        <ThemeToggle />
      </div>

      <div className="auth-container">

        {/* LEFT SECTION: Displays application branding and key features. */}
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

          {/* Highlights the main benefits available after creating an account. */}
          <div className="auth-benefits">

            <div>✓ Upload PDF Documents</div>
            <div>✓ Highlight Important Text</div>
            <div>✓ Manage Your Notes</div>
            <div>✓ Generate Smart Summaries</div>

          </div>

        </div>


        {/* RIGHT SECTION: Contains the user registration form. */}
        <div className="auth-right">

          <div className="auth-form-container">

            {/* Displays the registration form heading and description. */}
            <div className="auth-heading">

              <h2>Create Account</h2>

              <p>
                Fill in your details to get started.
              </p>

            </div>

            {/* Calls the registration handler when the form is submitted. */}
            <form onSubmit={handleRegister}>

              {/* FULL NAME: Collects the user's name. */}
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


              {/* EMAIL: Collects the user's email address. */}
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


              {/* PASSWORD: Collects the password and provides a visibility toggle. */}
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

                  {/* Allows the user to show or hide the entered password. */}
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


                {/* PASSWORD REQUIREMENTS: Shows the status of each password rule. */}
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


              {/* CONFIRM PASSWORD: Checks the password entered by the user again. */}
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

                  {/* Allows the user to show or hide the confirmation password. */}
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


              {/* TERMS: Requires the user to accept the terms before registration. */}
              <div className="terms-checkbox">

                <input type="checkbox" required />

                <span>
                  I agree to the Terms and Conditions
                  and Privacy Policy.
                </span>

              </div>


              {/* ERROR MESSAGE: Displays validation or backend errors when available. */}
              {error && (
                <div className="auth-error">
                  {error}
                </div>
              )}


              {/* REGISTER BUTTON: Submits the form and displays the loading status. */}
              <button
                className="auth-submit-btn"
                type="submit"
                disabled={loading}
              >

                {loading ? "Creating Account..." : "Create Account"}

                {!loading && <ArrowRight size={18} />}

              </button>

            </form>


            {/* LOGIN LINK: Redirects existing users to the login page. */}
            <div className="auth-switch">

              Already have an account?

              <Link to="/login">
                Sign In
              </Link>

            </div>


            {/* HOME LINK: Returns the user to the application home page. */}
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