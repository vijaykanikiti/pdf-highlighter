import { Search, Bell, ChevronDown } from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import "../styles/navbar.css";

const Navbar = () => {
  return (
    <nav className="main-navbar">

      {/* Logo */}
      <div className="navbar-brand">
        <div className="brand-icon">
          <i className="bi bi-file-earmark-pdf-fill"></i>
        </div>

        <span>
          PDF<span className="brand-highlight">Manager</span>
        </span>
      </div>

      {/* Search */}
      <div className="navbar-search">
        <Search size={19} />

        <input
          type="text"
          placeholder="Search documents, notes..."
        />

        <span className="search-shortcut">Ctrl K</span>
      </div>

      {/* Right Actions */}
      <div className="navbar-actions">

        <ThemeToggle />

        <button
          className="notification-btn"
          type="button"
          aria-label="Notifications"
        >
          <Bell size={20} />
          <span className="notification-dot"></span>
        </button>

        {/* Profile */}
        <button
          className="navbar-profile"
          type="button"
          aria-label="User profile"
        >
         

          <div className="profile-info">
            <h6>Vijay</h6>
            <small>Student</small>
          </div>

          <ChevronDown className="profile-chevron" size={17} />
        </button>

      </div>

    </nav>
  );
};

export default Navbar;