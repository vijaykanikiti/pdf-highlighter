// Import Sun and Moon icons for the theme toggle button
import { Sun, Moon } from "lucide-react";

// Import custom theme context to access theme state and toggle functionality
import { useTheme } from "../context/ThemeContext";

// ThemeToggle component allows users to switch between light and dark themes
const ThemeToggle = () => {

  // Get the current theme and theme switching function from ThemeContext
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      className="theme-toggle"

      // Switch the application theme when the button is clicked
      onClick={toggleTheme}

      // Provide tooltip and accessibility label for the button
      title="Change Theme"
      aria-label="Change theme"
    >
      {/* Display Moon icon in light mode and Sun icon in dark mode */}
      {theme === "light" ? (
        <Moon size={20} />
      ) : (
        <Sun size={20} />
      )}
    </button>
  );
};

// Export ThemeToggle component for reuse across the application
export default ThemeToggle;