// Import navigation components and navigation hook from React Router
import { NavLink, useNavigate } from "react-router-dom";

// Import icons used in the sidebar navigation menu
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

// Import sidebar-specific styles
import "../styles/sidebar.css";

// Sidebar component provides navigation between application modules
const Sidebar = () => {

  // Initialize navigation function for redirecting between pages
  const navigate = useNavigate();

  // Define sidebar menu sections and their corresponding navigation items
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

  // Handle user logout and redirect to the login page
  const handleLogout = () => {

    // Ask the user to confirm before logging out
    const confirmLogout = window.confirm(
      "Are you sure you want to logout?"
    );

    // Stop the logout process if the user cancels confirmation
    if (!confirmLogout) return;

    // Remove the currently logged-in user's information from local storage
    localStorage.removeItem("currentUser");

    // Redirect to the login page and replace the current browser history entry
    navigate("/login", { replace: true });
  };

  return (
    <aside className="main-sidebar">

      {/* Navigation link for uploading new PDF documents */}
      <NavLink to="/upload" className="sidebar-upload">
        <Upload size={18} />
        <span>Upload PDF</span>
      </NavLink>

      {/* Dynamically render sidebar sections and their navigation links */}
      {menuItems.map((section, index) => (

        <div className="sidebar-section" key={index}>

          {/* Display the heading for each sidebar section */}
          <p className="sidebar-heading">
            {section.title}
          </p>

          {/* Render individual navigation links for the current section */}
          {section.items.map((item) => {

            // Get the icon component associated with the current menu item
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}

                // Apply the active class when the corresponding route is selected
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

      {/* Bottom section containing logout action and application version */}
      <div className="sidebar-bottom">

        {/* Logout button triggers the logout confirmation process */}
        <button
          type="button"
          className="sidebar-logout"
          onClick={handleLogout}
        >
          <LogOut size={19} />
          <span>Logout</span>
        </button>

        {/* Display the current application version */}
        <div className="sidebar-version">
          PDF Manager v1.0
        </div>

      </div>

    </aside>
  );
};

// Export Sidebar component for reuse throughout the application
export default Sidebar;