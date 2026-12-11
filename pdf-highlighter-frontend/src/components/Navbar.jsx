// Import icons used in the navigation bar
import { Search, Bell, ChevronDown } from "lucide-react";

// Import theme toggle component to switch application appearance
import ThemeToggle from "./ThemeToggle";

// Import navbar-specific styles
import "../styles/navbar.css";

// Navbar component displays the application's top navigation section
const Navbar = () => {
  return (
    <nav className="main-navbar">

      {/* Application logo and brand name */}
      <div className="navbar-brand">
        <div className="brand-icon">
          <i className="bi bi-file-earmark-pdf-fill"></i>
        </div>

        <span>
          PDF<span className="brand-highlight">Manager</span>
        </span>
      </div>

      {/* Search section for documents and notes */}
      <div className="navbar-search">
        <Search size={19} />

        <input
          type="text"
          placeholder="Search documents, notes..."
        />

        {/* Displays the keyboard shortcut for search */}
        <span className="search-shortcut">Ctrl K</span>
      </div>

      {/* Contains theme, notification, and profile actions */}
      <div className="navbar-actions">

        {/* Allows users to switch between available themes */}
        <ThemeToggle />

        {/* Notification button displays the notification indicator */}
        <button
          className="notification-btn"
          type="button"
          aria-label="Notifications"
        >
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>

        {/* Displays the current user's profile information */}
        <button
          className="navbar-profile"
          type="button"
          aria-label="User profile"
        >

          {/* User name and role information */}
          <div className="profile-info">
            <h6>Vijay</h6>
            <small>Student</small>
          </div>

          {/* Dropdown indicator for profile options */}
          <ChevronDown className="profile-chevron" size={17} />
        </button>

      </div>

    </nav>
  );
};

// Export Navbar component for use in other application components
export default Navbar;