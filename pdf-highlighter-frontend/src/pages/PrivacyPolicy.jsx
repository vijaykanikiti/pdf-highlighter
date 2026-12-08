import { Link } from "react-router-dom";
import { ShieldCheck, ArrowLeft, LockKeyhole } from "lucide-react";
import "../styles/legal.css";

function PrivacyPolicy() {
  return (
    <div className="legal-page">

      <div className="legal-container">

        <Link to="/" className="legal-back-btn">
          <ArrowLeft size={17} />
          Back to Home
        </Link>

        <div className="legal-header">

          <div className="legal-icon">
            <ShieldCheck size={30} />
          </div>

          <span>PDF MANAGER</span>
          <h1>Privacy Policy</h1>

          <p>
            Learn how PDF Manager handles and uses your
            information when you use our platform.
          </p>

          <small>Last Updated: December 3, 2026</small>

        </div>

        <div className="legal-content">

          <section>
            <h2>1. Introduction</h2>
            <p>
              Your privacy is important to us. This Privacy Policy
              explains what information may be collected and how
              it is used when you access PDF Manager.
            </p>
          </section>

          <section>
            <h2>2. Information We Collect</h2>
            <p>Depending on the features you use, the application
              may process the following information:
            </p>

            <ul>
              <li>Name and email address.</li>
              <li>Account authentication information.</li>
              <li>Uploaded PDF documents.</li>
              <li>Saved highlights and notes.</li>
              <li>Application preferences and settings.</li>
            </ul>
          </section>

          <section>
            <h2>3. How We Use Your Information</h2>
            <p>Information may be used to:</p>

            <ul>
              <li>Create and manage user accounts.</li>
              <li>Provide PDF upload and reading functionality.</li>
              <li>Save document highlights and personal notes.</li>
              <li>Generate summaries and identify keywords.</li>
              <li>Improve application functionality.</li>
              <li>Respond to user support requests.</li>
            </ul>
          </section>

          <section>
            <h2>4. Document Privacy</h2>
            <p>
              Documents uploaded to PDF Manager are processed
              to provide the application's PDF reading,
              highlighting and analysis features. Users should
              avoid uploading confidential or sensitive documents
              unless they understand and accept how the application
              stores and processes those documents.
            </p>
          </section>

          <section>
            <h2>5. Data Storage</h2>
            <p>
              Account and application data may be stored using
              the database and browser storage technologies
              configured for the application. Storage methods
              depend on the feature being used.
            </p>
          </section>

          <section>
            <h2>6. Authentication</h2>
            <p>
              The application may support email-based registration,
              Google login and password recovery. Authentication
              information is processed to verify users and provide
              account access.
            </p>
          </section>

          <section>
            <h2>7. Third-Party Services</h2>
            <p>
              Certain features may depend on third-party services,
              such as Google authentication or email delivery
              providers. Their handling of information is subject
              to their own privacy policies and terms.
            </p>
          </section>

          <section>
            <h2>8. Data Security</h2>
            <p>
              We aim to use appropriate measures to protect
              application information. However, no internet-based
              application or storage system can guarantee
              absolute security.
            </p>
          </section>

          <section>
            <h2>9. User Responsibilities</h2>
            <ul>
              <li>Keep your login credentials confidential.</li>
              <li>Do not share your account with unauthorized users.</li>
              <li>Upload documents only when you have permission.</li>
              <li>Log out when using a shared computer.</li>
            </ul>
          </section>

          <section>
            <h2>10. Your Privacy Choices</h2>
            <p>
              You may contact the application administrator
              regarding your account information or requests
              to correct or delete personal information.
              Requests will be handled according to applicable
              requirements and the application's capabilities.
            </p>
          </section>

          <section>
            <h2>11. Policy Updates</h2>
            <p>
              This Privacy Policy may be updated when application
              features or data-handling practices change.
              Updated information will be published on this page.
            </p>
          </section>

          <section>
            <h2>12. Contact</h2>
            <p>
              For privacy-related questions or concerns,
              please contact the application administrator.
            </p>
          </section>

        </div>

        <div className="legal-footer">
          <LockKeyhole size={18} />
          <span>Your privacy matters to us.</span>
        </div>

        <div className="legal-navigation">
          <Link to="/terms-and-conditions">
            Terms & Conditions
          </Link>
          <Link to="/login">Login</Link>
          <Link to="/">Home</Link>
        </div>

      </div>
    </div>
  );
}

export default PrivacyPolicy;