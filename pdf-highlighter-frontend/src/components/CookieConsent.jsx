
import { useEffect, useState } from "react";
import { Cookie, X, Settings2 } from "lucide-react";
import { Link } from "react-router-dom";
import "../styles/cookie-consent.css";

const defaultPreferences = {
  necessary: true,
  analytics: false,
  marketing: false,
};

const CookieConsent = () => {
  const [visible, setVisible] = useState(false);
  const [customizing, setCustomizing] = useState(false);
  const [preferences, setPreferences] = useState(defaultPreferences);

  useEffect(() => {
    const savedConsent = localStorage.getItem("cookie-consent");

    if (!savedConsent) {
      setVisible(true);
    }
  }, []);

  const saveConsent = (selectedPreferences) => {
    localStorage.setItem(
      "cookie-consent",
      JSON.stringify({
        ...selectedPreferences,
        savedAt: new Date().toISOString(),
      })
    );

    setPreferences(selectedPreferences);
    setVisible(false);
    setCustomizing(false);
  };

  const acceptAll = () => {
    saveConsent({
      necessary: true,
      analytics: true,
      marketing: true,
    });
  };

  const rejectAll = () => {
    saveConsent({
      necessary: true,
      analytics: false,
      marketing: false,
    });
  };

  const handlePreferenceChange = (key) => {
    setPreferences((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));
  };

  if (!visible) return null;

  return (
    <div className="cookie-overlay">
      <div className="cookie-consent-card">
        <div className="cookie-consent-header">
          <div className="cookie-icon">
            <Cookie size={27} />
          </div>

          <button
            className="cookie-close-btn"
            onClick={rejectAll}
            aria-label="Reject optional cookies and close"
          >
            <X size={20} />
          </button>
        </div>

        <h2>We Value Your Privacy</h2>

        <p className="cookie-description">
          We use cookies to keep our PDF Highlighter and Notes Manager
          working smoothly, remember your preferences, and improve
          your experience. You can choose which optional cookies to allow.
        </p>

        {!customizing ? (
          <>
            <div className="cookie-policy-link">
              <Link to="/cookie-policy" onClick={() => setVisible(false)}>
                Read our Cookie Policy
              </Link>
            </div>

            <div className="cookie-actions">
              <button className="cookie-reject-btn" onClick={rejectAll}>
                Reject All
              </button>

              <button
                className="cookie-customize-btn"
                onClick={() => setCustomizing(true)}
              >
                <Settings2 size={16} />
                Customize
              </button>

              <button className="cookie-accept-btn" onClick={acceptAll}>
                Accept All
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="cookie-preferences">
              <div className="cookie-preference-item">
                <div>
                  <h4>Necessary Cookies</h4>
                  <p>Required for essential website functionality.</p>
                </div>
                <input type="checkbox" checked disabled />
              </div>

              <div className="cookie-preference-item">
                <div>
                  <h4>Analytics Cookies</h4>
                  <p>Help us understand website usage, if analytics are enabled.</p>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.analytics}
                  onChange={() => handlePreferenceChange("analytics")}
                />
              </div>

              <div className="cookie-preference-item">
                <div>
                  <h4>Marketing Cookies</h4>
                  <p>Used for relevant marketing, if marketing tools are enabled.</p>
                </div>
                <input
                  type="checkbox"
                  checked={preferences.marketing}
                  onChange={() => handlePreferenceChange("marketing")}
                />
              </div>
            </div>

            <div className="cookie-actions">
              <button
                className="cookie-reject-btn"
                onClick={rejectAll}
              >
                Reject All
              </button>

              <button
                className="cookie-accept-btn"
                onClick={() => saveConsent(preferences)}
              >
                Save Preferences
              </button>
            </div>
          </>
        )}

        <p className="cookie-footer-text">
          You can change your cookie preferences at any time.
        </p>
      </div>
    </div>
  );
};

export default CookieConsent;
