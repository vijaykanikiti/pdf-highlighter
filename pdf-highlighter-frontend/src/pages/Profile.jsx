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

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    bio: "",
    role: "USER",
  });

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const currentUser = JSON.parse(
          localStorage.getItem("currentUser") || "{}"
        );

        const savedProfile = JSON.parse(
          localStorage.getItem("userProfile") || "{}"
        );

        if (!currentUser.id) {
          throw new Error("User ID not found. Please login again.");
        }

        const response = await fetch(
          `${API_BASE_URL}/users/${currentUser.id}`
        );

        if (!response.ok) {
          throw new Error("Unable to load profile.");
        }

        const userData = await response.json();

        setProfile({
          name: userData.name || "",
          email: userData.email || "",
          phone: savedProfile.phone || "",
          bio: savedProfile.bio || "",
          role: userData.role || "USER",
        });
      } catch (error) {
        console.error("Profile loading error:", error);
        setMessage(error.message || "Unable to load profile.");
        setMessageType("error");
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setProfile((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = async (event) => {
    event.preventDefault();

    if (!profile.name.trim() || !profile.email.trim()) {
      setMessage("Name and email are required.");
      setMessageType("error");
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      const currentUser = JSON.parse(
        localStorage.getItem("currentUser") || "{}"
      );

      if (!currentUser.id) {
        throw new Error("User ID not found. Please login again.");
      }

      const updatedProfile = {
        name: profile.name.trim(),
        email: profile.email.trim(),
      };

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

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error || "Unable to update profile.");
      }

      const updatedUser = await response.json();

      // Save phone and bio locally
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

      // Update logged-in user information
      localStorage.setItem(
        "currentUser",
        JSON.stringify({
          ...currentUser,
          name: updatedUser.name,
          email: updatedUser.email,
          role: updatedUser.role,
        })
      );

      setProfile((prev) => ({
        ...prev,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role || prev.role,
      }));

      setMessage("Your profile has been updated successfully!");
      setMessageType("success");

      setTimeout(() => {
        setMessage("");
        setMessageType("");
      }, 3000);

    } catch (error) {
      console.error("Profile update error:", error);
      setMessage(error.message || "Unable to update profile.");
      setMessageType("error");
    } finally {
      setSaving(false);
    }
  };

  const initials = profile.name
    ? profile.name
        .trim()
        .split(/\s+/)
        .map((word) => word.charAt(0))
        .join("")
        .substring(0, 2)
        .toUpperCase()
    : "U";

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

      {/* PAGE HEADER */}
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

        <button
          className="profile-back-btn"
          onClick={() => navigate("/dashboard")}
        >
          <ArrowLeft size={17} />
          Dashboard
        </button>
      </div>

      {/* PROFILE LAYOUT */}
      <div className="profile-layout">

        {/* LEFT PROFILE CARD */}
        <div className="profile-sidebar-card">

          <div className="profile-cover">
            <div className="profile-cover-pattern" />
          </div>

          <div className="profile-avatar-section">

            <div className="profile-avatar">
              {initials}
            </div>

            <h2>{profile.name || "User"}</h2>

            <p>{profile.email}</p>

            <span className="profile-role">
              <ShieldCheck size={14} />
              {profile.role}
            </span>

          </div>

          <div className="profile-sidebar-divider" />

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

        {/* RIGHT FORM CARD */}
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

          <form onSubmit={handleSave}>

            <div className="profile-form-grid">

              {/* FULL NAME */}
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

              {/* EMAIL */}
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

              {/* PHONE */}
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

              {/* ROLE */}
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

            {/* BIO */}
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

            {/* MESSAGE */}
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

            {/* ACTIONS */}
            <div className="profile-form-actions">

              <button
                type="button"
                className="profile-cancel-btn"
                onClick={() => navigate("/dashboard")}
              >
                Cancel
              </button>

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