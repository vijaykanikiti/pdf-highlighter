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

const defaultSettings = {
  notifications: true,
  autosave: true,
  highlightColor: "#ffe600",
};

function Settings() {
  const [settings, setSettings] = useState(defaultSettings);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const savedSettings = JSON.parse(
        localStorage.getItem("pdf-manager-settings") || "null"
      );

      if (savedSettings) {
        setSettings({
          ...defaultSettings,
          ...savedSettings,
        });
      }
    } catch (error) {
      console.error("Unable to load settings:", error);
      setSettings(defaultSettings);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleToggle = (name) => {
    setSettings((prev) => ({
      ...prev,
      [name]: !prev[name],
    }));

    setMessage("");
  };

  const handleColorChange = (event) => {
    setSettings((prev) => ({
      ...prev,
      highlightColor: event.target.value,
    }));

    setMessage("");
  };

  const handleSave = () => {
    try {
      localStorage.setItem(
        "pdf-manager-settings",
        JSON.stringify(settings)
      );

      setMessage("Your settings have been saved successfully!");
      setMessageType("success");

      setTimeout(() => {
        setMessage("");
        setMessageType("");
      }, 3000);
    } catch (error) {
      console.error("Settings save error:", error);

      setMessage("Unable to save settings. Please try again.");
      setMessageType("error");
    }
  };

  const handleReset = () => {
    const confirmed = window.confirm(
      "Are you sure you want to reset all settings to default?"
    );

    if (!confirmed) return;

    try {
      const resetSettings = { ...defaultSettings };

      setSettings(resetSettings);

      localStorage.setItem(
        "pdf-manager-settings",
        JSON.stringify(resetSettings)
      );

      setMessage("All settings have been reset to default.");
      setMessageType("success");
    } catch (error) {
      console.error("Settings reset error:", error);

      setMessage("Unable to reset settings.");
      setMessageType("error");
    }
  };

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

      {/* HEADER */}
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

      {/* SETTINGS OVERVIEW */}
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

      {/* APPEARANCE */}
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

          <div className="settings-theme-control">
            <ThemeToggle />
          </div>

        </div>

      </div>

      {/* NOTIFICATIONS */}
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

      {/* DOCUMENT PREFERENCES */}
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

        {/* AUTO SAVE */}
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

            <div
              className="settings-color-preview"
              style={{
                backgroundColor: settings.highlightColor,
              }}
            />

            <input
              type="color"
              value={settings.highlightColor}
              onChange={handleColorChange}
              aria-label="Choose highlight colour"
            />

            <span>{settings.highlightColor.toUpperCase()}</span>

          </div>

        </div>

      </div>

      {/* MESSAGE */}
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

      {/* ACTIONS */}
      <div className="settings-actions">

        <div className="settings-actions-info">
          <ShieldCheck size={17} />
          <span>Your preferences are stored on this device.</span>
        </div>

        <div className="settings-action-buttons">

          <button
            className="settings-reset-btn"
            onClick={handleReset}
          >
            <RotateCcw size={17} />
            Reset Defaults
          </button>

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