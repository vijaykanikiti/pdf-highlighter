import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  User,
  Mail,
  Phone,
  Save,
  ArrowLeft,
  ShieldCheck,
  UserCircle,
  FileText,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  Sparkles,
} from "lucide-react";

import API_BASE_URL from "../utils/api";

import "../styles/profile.css";

function Profile() {
  const navigate = useNavigate();

  // Store the user's profile information and initialize default values.
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    bio: "",
    role: "USER",
  });

  // Manage success/error messages and profile loading/saving states.
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Load the user's profile information when the component is mounted.
  useEffect(() => {
    const loadProfile = async () => {
      try {
        // Retrieve the logged-in user's session from localStorage.
        const currentUser = JSON.parse(
          localStorage.getItem("currentUser") || "{}"
        );

        // Retrieve additional profile information saved locally.
        const savedProfile = JSON.parse(
          localStorage.getItem("userProfile") || "{}"
        );

        // Check whether the logged-in user's ID is available.
        if (!currentUser.id) {
          throw new Error("User ID not found. Please login again.");
        }

        // Fetch the user's latest account information from the backend.
        const response = await fetch(
          `${API_BASE_URL}/users/${currentUser.id}`
        );

        // Handle unsuccessful API responses.
        if (!response.ok) {
          throw new Error("Unable to load profile.");
        }

        const userData = await response.json();

        // Populate the profile form with backend and locally saved data.
        setProfile({
          name: userData.name || "",
          email: userData.email || "",
          phone: savedProfile.phone || "",
          bio: savedProfile.bio || "",
          role: userData.role || "USER",
        });
      } catch (error) {
        // Log errors and display a message if profile loading fails.
        console.error("Profile loading error:", error);
        setMessage(error.message || "Unable to load profile.");
        setMessageType("error");
      } finally {
        // Stop the loading indicator after the request completes.
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  // Update the corresponding profile field whenever the user types.
  const handleChange = (event) => {
    const { name, value } = event.target;

    // Preserve existing values while updating the selected field.
    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Validate and save the updated profile information.
  const handleSave = async (event) => {
    event.preventDefault();

    // Ensure that the required name and email fields are not empty.
    if (!profile.name.trim() || !profile.email.trim()) {
      setMessage("Name and email are required.");
      setMessageType("error");
      return;
    }

    try {
      // Start the saving process and clear previous messages.
      setSaving(true);
      setMessage("");

      // Retrieve the current user's session information.
      const currentUser = JSON.parse(
        localStorage.getItem("currentUser") || "{}"
      );

      // Verify that a valid user ID is available.
      if (!currentUser.id) {
        throw new Error("User ID not found. Please login again.");
      }

      // Prepare the profile fields that are updated through the backend.
      const updatedProfile = {
        name: profile.name.trim(),
        email: profile.email.trim(),
      };

      // Send the updated name and email to the Spring Boot backend.
      const response = await fetch(
        `${API_BASE_URL}/users/${currentUser.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(updatedProfile),
        }
      );

      // Read and display the backend error if the update fails.
      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || "Unable to update profile.");
      }

      const updatedUser = await response.json();

      // Save phone and bio locally because these fields are not sent
      // to the backend by the current profile update request.
      const localProfile = {
        phone: profile.phone,
        bio: profile.bio,
      };

      localStorage.setItem(
        "userProfile",
        JSON.stringify({
          ...localProfile,
          name: updatedUser.name,
          email: updatedUser.email,
        })
      );

      // Update the logged-in user information in localStorage
      // so the latest name, email, and role are available across the app.
      localStorage.setItem(
        "currentUser",
        JSON.stringify({
          ...currentUser,
          name: updatedUser.name,
          email: updatedUser.email,
          role: updatedUser.role,
        })
      );

      // Refresh the profile form with the updated backend response.
      setProfile((prev) => ({
        ...prev,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role || prev.role,
      }));

      // Display a success message after the profile is updated.
      setMessage("Your profile has been updated successfully!");
      setMessageType("success");

      // Automatically clear the success message after three seconds.
      setTimeout(() => {
        setMessage("");
        setMessageType("");
      }, 3000);

    } catch (error) {
      // Handle and display errors that occur during profile updates.
      console.error("Profile update error:", error);
      setMessage(error.message || "Unable to update profile.");
      setMessageType("error");
    } finally {
      // Re-enable the save button after the operation completes.
      setSaving(false);
    }
  };

  // Generate the user's initials for the profile avatar.
  const initials = profile.name
    ? profile.name
        .trim()
        .split(/\s+/)
        .map((word) => word.charAt(0))
        .join("")
        .substring(0, 2)
        .toUpperCase()
    : "U";

  // Display a loading screen while profile information is being retrieved.
  if (loading) {
    return (
      <div className="profile-page">
        <div className="profile-loading">
          <LoaderCircle size={35} className="profile-spinner" />
          <h3>Loading your profile...</h3>
          <p>Please wait while we retrieve your information.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">

      {/* PAGE HEADER
          Displays the page title, description, and dashboard navigation. */}
      <div className="profile-header">
        <div>
          <div className="profile-eyebrow">
            <Sparkles size={15} />
            ACCOUNT MANAGEMENT
          </div>

          <h1>My Profile</h1>

          <p>
            Manage your personal information and account details.
          </p>
        </div>

        {/* Navigate back to the dashboard. */}
        <button
          className="profile-back-btn"
          onClick={() => navigate("/dashboard")}
        >
          <ArrowLeft size={17} />
          Dashboard
        </button>
      </div>

      {/* PROFILE LAYOUT
          Contains the profile summary card and personal information form. */}
      <div className="profile-layout">

        {/* LEFT PROFILE CARD
            Displays the user's avatar, account type, and profile details. */}
        <div className="profile-sidebar-card">

          <div className="profile-cover">
            <div className="profile-cover-pattern" />
          </div>

          <div className="profile-avatar-section">

            {/* Display the generated initials as the profile avatar. */}
            <div className="profile-avatar">
              {initials}
            </div>

            <h2>{profile.name || "User"}</h2>

            <p>{profile.email}</p>

            {/* Display the user's account role. */}
            <span className="profile-role">
              <ShieldCheck size={14} />
              {profile.role}
            </span>

          </div>

          <div className="profile-sidebar-divider" />

          {/* Display additional account information. */}
          <div className="profile-account-info">

            <div className="profile-info-row">
              <div className="profile-info-icon">
                <UserCircle size={18} />
              </div>

              <div>
                <span>Account Type</span>
                <strong>{profile.role}</strong>
              </div>
            </div>

            <div className="profile-info-row">
              <div className="profile-info-icon">
                <Mail size={18} />
              </div>

              <div>
                <span>Email Address</span>
                <strong>{profile.email || "Not available"}</strong>
              </div>
            </div>

            <div className="profile-info-row">
              <div className="profile-info-icon">
                <FileText size={18} />
              </div>

              <div>
                <span>Profile Status</span>
                <strong className="profile-active-status">
                  Active
                </strong>
              </div>
            </div>

          </div>

        </div>

        {/* RIGHT FORM CARD
            Allows the user to view and update personal information. */}
        <div className="profile-card">

          <div className="profile-form-header">
            <div>
              <h2>Personal Information</h2>
              <p>
                Update your personal details below.
              </p>
            </div>

            <div className="profile-form-header-icon">
              <User size={23} />
            </div>
          </div>

          {/* Submit the form to save the updated profile information. */}
          <form onSubmit={handleSave}>

            <div className="profile-form-grid">

              {/* FULL NAME FIELD */}
              <div className="profile-field">
                <label htmlFor="profile-name">
                  Full Name <span>*</span>
                </label>

                <div className="profile-input">
                  <User size={18} />

                  <input
                    id="profile-name"
                    type="text"
                    name="name"
                    value={profile.name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                  />
                </div>
              </div>

              {/* EMAIL ADDRESS FIELD */}
              <div className="profile-field">
                <label htmlFor="profile-email">
                  Email Address <span>*</span>
                </label>

                <div className="profile-input">
                  <Mail size={18} />

                  <input
                    id="profile-email"
                    type="email"
                    name="email"
                    value={profile.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    required
                  />
                </div>
              </div>

              {/* PHONE NUMBER FIELD */}
              <div className="profile-field">
                <label htmlFor="profile-phone">
                  Phone Number
                </label>

                <div className="profile-input">
                  <Phone size={18} />

                  <input
                    id="profile-phone"
                    type="tel"
                    name="phone"
                    value={profile.phone}
                    onChange={handleChange}
                    placeholder="Enter your phone number"
                  />
                </div>
              </div>

              {/* ACCOUNT ROLE FIELD
                  This field is read-only and cannot be changed from this form. */}
              <div className="profile-field">
                <label>Account Role</label>

                <div className="profile-input profile-readonly">
                  <ShieldCheck size={18} />

                  <input
                    type="text"
                    value={profile.role}
                    readOnly
                  />
                </div>
              </div>

            </div>

            {/* BIO FIELD
                Allows the user to add or update a short personal description. */}
            <div className="profile-field profile-bio">
              <label htmlFor="profile-bio">
                About Me
              </label>

              <textarea
                id="profile-bio"
                name="bio"
                value={profile.bio}
                onChange={handleChange}
                placeholder="Write something about yourself..."
                rows="5"
              />

              <small>
                Tell us a little about yourself.
              </small>
            </div>

            {/* MESSAGE SECTION
                Displays success or error feedback after form submission. */}
            {message && (
              <div
                className={`profile-message ${messageType}`}
                role="alert"
              >
                {messageType === "success" ? (
                  <CheckCircle2 size={19} />
                ) : (
                  <AlertCircle size={19} />
                )}

                <span>{message}</span>
              </div>
            )}

            {/* FORM ACTIONS
                Provides cancel and save buttons for profile management. */}
            <div className="profile-form-actions">

              {/* Return to the dashboard without saving changes. */}
              <button
                type="button"
                className="profile-cancel-btn"
                onClick={() => navigate("/dashboard")}
              >
                Cancel
              </button>

              {/* Submit the form and show a loading state while saving. */}
              <button
                type="submit"
                className="profile-save-btn"
                disabled={saving}
              >
                {saving ? (
                  <>
                    <LoaderCircle
                      size={18}
                      className="profile-spinner"
                    />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={18} />
                    Save Changes
                  </>
                )}
              </button>

            </div>

          </form>

        </div>

      </div>

    </div>
  );
}

export default Profile;