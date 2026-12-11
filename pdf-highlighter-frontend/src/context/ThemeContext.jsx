// Import React functions for creating context, managing state, and handling side effects
import { createContext, useContext, useEffect, useState } from "react";

// Create a context to share theme information across application components
const ThemeContext = createContext();

// ThemeProvider manages the application's theme and provides it to child components
export const ThemeProvider = ({ children }) => {

  // Initialize the theme using the saved preference from local storage
  // Use light theme as the default if no previous preference exists
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("app-theme") || "light";
  });

  // Update the application theme whenever the theme state changes
  useEffect(() => {

    // Apply the selected theme to the root HTML element
    document.documentElement.setAttribute("data-theme", theme);

    // Save the selected theme preference in local storage
    localStorage.setItem("app-theme", theme);

  }, [theme]);

  // Toggle between light and dark themes
  const toggleTheme = () => {
    setTheme((prevTheme) =>
      prevTheme === "light" ? "dark" : "light"
    );
  };

  return (
    // Provide theme state and toggle function to all child components
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

// Custom hook to access theme context from any component
export const useTheme = () => useContext(ThemeContext);