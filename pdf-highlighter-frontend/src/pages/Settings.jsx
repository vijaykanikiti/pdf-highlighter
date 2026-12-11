import { useEffect, useState } from "react";

import {
  Settings as SettingsIcon,
  Bell,
  Save,
  RotateCcw,
  Palette,
  Highlighter,
  Sun,
  Moon,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  ShieldCheck,
  LoaderCircle,
} from "lucide-react";

import ThemeToggle from "../components/ThemeToggle";

import "../styles/settings-page.css";

// Default application preferences used when no saved settings are available.
const defaultSettings = {
  notifications: true,
  autosave: true,
  highlightColor: "#ffe600",
};

function Settings() {
  // Store the user's application preferences and feedback messages.
  const [settings, setSettings] = useState(defaultSettings);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(true);

  // Load previously saved settings from localStorage when the page opens.
  useEffect(() => {
    try {
      const savedSettings = JSON.parse(
        localStorage.getItem("pdf-manager-settings") || "null"
      );

      // Merge saved preferences with defaults to handle missing settings.
      if (savedSettings) {
        setSettings({
          ...defaultSettings,
          ...savedSettings,
        });
      }
    } catch (error) {
      // Use default preferences if saved settings cannot be loaded.
      console.error("Unable to load settings:", error);
      setSettings(defaultSettings);
    } finally {
      // Stop displaying the loading screen after initialization.
      setLoading(false);
    }
  }, []);

  // Toggle a boolean preference such as notifications or auto save.
  const handleToggle = (name) => {
    setSettings((prev) => ({
      ...prev,
      [name]: !prev[name],
    }));

    // Clear any previous feedback when a setting is changed.
    setMessage("");
  };

  // Update the default highlight colour selected by the user.
  const handleColorChange = (event) => {
    setSettings((prev) => ({
      ...prev,
      highlightColor: event.target.value,
    }));

    setMessage("");
  };

  // Save the current preferences in the browser's localStorage.
  const handleSave = () => {
    try {
      localStorage.setItem(
        "pdf-manager-settings",
        JSON.stringify(settings)
      );

      // Display a success message after saving preferences.
      setMessage("Your settings have been saved successfully!");
      setMessageType("success");

      // Automatically clear the success message after three seconds.
      setTimeout(() => {
        setMessage("");
        setMessageType("");
      }, 3000);
    } catch (error) {
      // Display an error message if the preferences cannot be saved.
      console.error("Settings save error:", error);

      setMessage("Unable to save settings. Please try again.");
      setMessageType("error");
    }
  };

  // Restore all preferences to their original default values.
  const handleReset = () => {
    // Ask for confirmation before resetting the user's preferences.
    const confirmed = window.confirm(
      "Are you sure you want to reset all settings to default?"
    );

    if (!confirmed) return;

    try {
      const resetSettings = { ...defaultSettings };

      // Update the settings displayed on the page.
      setSettings(resetSettings);

      // Persist the default preferences in localStorage.
      localStorage.setItem(
        "pdf-manager-settings",
        JSON.stringify(resetSettings)
      );

      setMessage("All settings have been reset to default.");
      setMessageType("success");
    } catch (error) {
      // Handle errors that occur while resetting preferences.
      console.error("Settings reset error:", error);

      setMessage("Unable to reset settings.");
      setMessageType("error");
    }
  };

  // Display a loading indicator while saved preferences are being retrieved.
  if (loading) {
    return (
      <div className="settings-page">
        <div className="settings-loading">
          <LoaderCircle className="settings-spinner" size={34} />
          <h3>Loading settings...</h3>
          <p>Please wait.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="settings-page">

      {/* HEADER: Displays the settings page title and description. */}
      <div className="settings-header">

        <div>
          <div className="settings-eyebrow">
            <Sparkles size={15} />
            PREFERENCES & CUSTOMIZATION
          </div>

          <h1>Settings</h1>

          <p>
            Customize your PDF Manager experience and manage
            your application preferences.
          </p>
        </div>

        <div className="settings-header-icon">
          <SettingsIcon size={35} />
        </div>

      </div>

      {/* SETTINGS OVERVIEW: Shows the current preference status. */}
      <div className="settings-overview">

        <div className="settings-overview-card">
          <div className="settings-overview-icon purple">
            <Palette size={21} />
          </div>

          <div>
            <span>Appearance</span>
            <strong>Customizable</strong>
          </div>
        </div>

        <div className="settings-overview-card">
          <div className="settings-overview-icon blue">
            <Bell size={21} />
          </div>

          <div>
            <span>Notifications</span>
            <strong>
              {settings.notifications ? "Enabled" : "Disabled"}
            </strong>
          </div>
        </div>

        <div className="settings-overview-card">
          <div className="settings-overview-icon green">
            <ShieldCheck size={21} />
          </div>

          <div>
            <span>Auto Save</span>
            <strong>
              {settings.autosave ? "Enabled" : "Disabled"}
            </strong>
          </div>
        </div>

      </div>

      {/* APPEARANCE: Allows users to customize the application theme. */}
      <div className="settings-card">

        <div className="settings-card-heading">

          <div className="settings-heading-icon purple">
            <Palette size={21} />
          </div>

          <div>
            <h2>Appearance</h2>
            <p>Personalize how your application looks.</p>
          </div>

        </div>

        <div className="settings-row">

          <div className="settings-row-info">

            <div className="settings-row-icon">
              <Sun size={20} />
            </div>

            <div>
              <h3>Theme Mode</h3>
              <p>
                Switch between light and dark themes.
              </p>
            </div>

          </div>

          {/* ThemeToggle manages the application's light and dark modes. */}
          <div className="settings-theme-control">
            <ThemeToggle />
          </div>

        </div>

      </div>

      {/* NOTIFICATIONS: Controls the user's notification preference. */}
      <div className="settings-card">

        <div className="settings-card-heading">

          <div className="settings-heading-icon blue">
            <Bell size={21} />
          </div>

          <div>
            <h2>Notifications</h2>
            <p>Manage your application notification preferences.</p>
          </div>

        </div>

        <div className="settings-row">

          <div className="settings-row-info">

            <div className="settings-row-icon">
              <Bell size={20} />
            </div>

            <div>
              <h3>Enable Notifications</h3>
              <p>
                Allow application notifications and updates.
              </p>
            </div>

          </div>

          {/* Update the notification preference when the switch changes. */}
          <label className="settings-switch">
            <input
              type="checkbox"
              checked={settings.notifications}
              onChange={() => handleToggle("notifications")}
              aria-label="Enable notifications"
            />

            <span />
          </label>

        </div>

      </div>

      {/* DOCUMENT PREFERENCES: Contains PDF-related customization options. */}
      <div className="settings-card">

        <div className="settings-card-heading">

          <div className="settings-heading-icon orange">
            <Highlighter size={21} />
          </div>

          <div>
            <h2>Document Preferences</h2>
            <p>
              Configure your PDF reading and highlighting preferences.
            </p>
          </div>

        </div>

        {/* AUTO SAVE: Controls the user's automatic saving preference. */}
        <div className="settings-row">

          <div className="settings-row-info">

            <div className="settings-row-icon">
              <Save size={20} />
            </div>

            <div>
              <h3>Auto Save</h3>
              <p>
                Enable automatic saving preferences.
              </p>
            </div>

          </div>

          {/* Update the auto-save preference when the switch changes. */}
          <label className="settings-switch">
            <input
              type="checkbox"
              checked={settings.autosave}
              onChange={() => handleToggle("autosave")}
              aria-label="Enable auto save"
            />

            <span />
          </label>

        </div>

        {/* HIGHLIGHT COLOUR: Lets users choose their preferred highlight colour. */}
        <div className="settings-row settings-color-row">

          <div className="settings-row-info">

            <div className="settings-row-icon">
              <Highlighter size={20} />
            </div>

            <div>
              <h3>Default Highlight Colour</h3>
              <p>
                Choose your preferred PDF highlight colour.
              </p>
            </div>

          </div>

          <div className="settings-color-control">

            {/* Preview the currently selected highlight colour. */}
            <div
              className="settings-color-preview"
              style={{
                backgroundColor: settings.highlightColor,
              }}
            />

            {/* Colour input updates the highlight colour preference. */}
            <input
              type="color"
              value={settings.highlightColor}
              onChange={handleColorChange}
              aria-label="Choose highlight colour"
            />

            {/* Display the selected colour as a hexadecimal value. */}
            <span>{settings.highlightColor.toUpperCase()}</span>

          </div>

        </div>

      </div>

      {/* MESSAGE: Displays success or error feedback to the user. */}
      {message && (
        <div className={`settings-message ${messageType}`}>

          {messageType === "success" ? (
            <CheckCircle2 size={19} />
          ) : (
            <AlertCircle size={19} />
          )}

          <span>{message}</span>

        </div>
      )}

      {/* ACTIONS: Provides options to reset or save application preferences. */}
      <div className="settings-actions">

        <div className="settings-actions-info">
          <ShieldCheck size={17} />
          <span>Your preferences are stored on this device.</span>
        </div>

        <div className="settings-action-buttons">

          {/* Reset all preferences to their default values. */}
          <button
            className="settings-reset-btn"
            onClick={handleReset}
          >
            <RotateCcw size={17} />
            Reset Defaults
          </button>

          {/* Save the updated preferences to localStorage. */}
          <button
            className="settings-save-btn"
            onClick={handleSave}
          >
            <Save size={17} />
            Save Settings
          </button>

        </div>

      </div>

    </div>
  );
}

export default Settings;