import { NavLink, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  Files,
  Highlighter,
  NotebookPen,
  Sparkles,
  UserRound,
  Settings,
  LogOut,
  Upload
} from "lucide-react";

import "../styles/sidebar.css";

const Sidebar = () => {
  const navigate = useNavigate();

  const menuItems = [
    {
      title: "MAIN MENU",
      items: [
        { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
        { name: "My Documents", path: "/documents", icon: Files },
        { name: "Highlights", path: "/highlights", icon: Highlighter },
        { name: "My Notes", path: "/notes", icon: NotebookPen }
      ]
    },
    {
      title: "TOOLS",
      items: [
        { name: "AI Summary", path: "/summary", icon: Sparkles }
      ]
    },
    {
      title: "ACCOUNT",
      items: [
        { name: "My Profile", path: "/profile", icon: UserRound },
        { name: "Settings", path: "/settings", icon: Settings }
      ]
    }
  ];

  // LOGOUT FUNCTION
  const handleLogout = () => {
    const confirmLogout = window.confirm(
      "Are you sure you want to logout?"
    );

    if (!confirmLogout) return;

    // Remove logged-in user information
    localStorage.removeItem("currentUser");

    // Redirect to login page and prevent back navigation
    navigate("/login", { replace: true });
  };

  return (
    <aside className="main-sidebar">

      {/* Upload Button */}
      <NavLink to="/upload" className="sidebar-upload">
        <Upload size={18} />
        <span>Upload PDF</span>
      </NavLink>

      {/* Navigation Menu */}
      {menuItems.map((section, index) => (

        <div className="sidebar-section" key={index}>

          <p className="sidebar-heading">
            {section.title}
          </p>

          {section.items.map((item) => {

            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? "active" : ""}`
                }
              >
                <Icon size={19} />
                <span>{item.name}</span>
              </NavLink>
            );

          })}

        </div>

      ))}

      {/* Sidebar Bottom */}
      <div className="sidebar-bottom">

        <button
          type="button"
          className="sidebar-logout"
          onClick={handleLogout}
        >
          <LogOut size={19} />
          <span>Logout</span>
        </button>

        <div className="sidebar-version">
          PDF Manager v1.0
        </div>

      </div>

    </aside>
  );
};

export default Sidebar;