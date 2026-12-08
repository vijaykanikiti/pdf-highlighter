import { Link } from "react-router-dom";
import { FileText, ArrowLeft, ShieldCheck } from "lucide-react";
import "../styles/legal.css";

function TermsAndConditions() {
  return (
    <div className="legal-page">

      <div className="legal-container">

        <Link to="/" className="legal-back-btn">
          <ArrowLeft size={17} />
          Back to Home
        </Link>

        <div className="legal-header">
          <div className="legal-icon">
            <FileText size={30} />
          </div>

          <span>PDF MANAGER</span>
          <h1>Terms & Conditions</h1>

          <p>
            Please read these terms carefully before using
            our PDF Highlighter and Notes Manager.
          </p>

          <small>Last Updated: December 3, 2026</small>
        </div>

        <div className="legal-content">

          <section>
            <h2>1. Acceptance of Terms</h2>
            <p>
              By accessing or using PDF Manager, you agree to
              follow these Terms and Conditions. If you do not
              agree with these terms, please do not use the
              application.
            </p>
          </section>

          <section>
            <h2>2. About Our Service</h2>
            <p>
              PDF Manager is a document management platform
              designed to help users upload, read, highlight,
              organize and analyze PDF documents.
            </p>
            <ul>
              <li>Upload and manage PDF documents.</li>
              <li>Read PDF documents online.</li>
              <li>Highlight important text.</li>
              <li>Create and manage personal notes.</li>
              <li>Generate document summaries and keywords.</li>
            </ul>
          </section>

          <section>
            <h2>3. User Accounts</h2>
            <p>
              Users are responsible for maintaining the
              confidentiality of their account credentials.
              You agree to provide accurate registration
              information and keep your account information
              updated.
            </p>
          </section>

          <section>
            <h2>4. Acceptable Use</h2>
            <p>You agree not to:</p>
            <ul>
              <li>Upload illegal or unauthorized documents.</li>
              <li>Attempt to damage or disrupt the application.</li>
              <li>Access another user's account without permission.</li>
              <li>Use the application for unlawful activities.</li>
              <li>Attempt to misuse or exploit application features.</li>
            </ul>
          </section>

          <section>
            <h2>5. Uploaded Documents</h2>
            <p>
              Users are responsible for the PDF documents they
              upload. You should only upload documents that you
              have permission to use. Users retain responsibility
              for their document content and applicable copyrights.
            </p>
          </section>

          <section>
            <h2>6. AI-Generated Content</h2>
            <p>
              The summary and analysis features may generate
              automated results from PDF content. These results
              may not always be completely accurate or complete.
              Users should verify important information using
              the original document.
            </p>
          </section>

          <section>
            <h2>7. Service Availability</h2>
            <p>
              We aim to provide a reliable service, but we do not
              guarantee uninterrupted access. Features may
              occasionally be unavailable because of maintenance,
              technical problems or updates.
            </p>
          </section>

          <section>
            <h2>8. Intellectual Property</h2>
            <p>
              The application's design, branding, interface and
              original software components belong to their
              respective owners. Users must not copy, distribute
              or misuse these materials without permission.
            </p>
          </section>

          <section>
            <h2>9. Account Termination</h2>
            <p>
              Access to the application may be restricted or
              terminated if a user violates these terms or
              misuses the service.
            </p>
          </section>

          <section>
            <h2>10. Changes to Terms</h2>
            <p>
              These Terms and Conditions may be updated when
              necessary. Continued use of the application after
              changes means you accept the updated terms.
            </p>
          </section>

          <section>
            <h2>11. Contact</h2>
            <p>
              If you have questions about these Terms and
              Conditions, please contact the application
              administrator.
            </p>
          </section>

        </div>

        <div className="legal-footer">
          <ShieldCheck size={18} />
          <span>Thank you for using PDF Manager.</span>
        </div>

        <div className="legal-navigation">
          <Link to="/privacy-policy">Privacy Policy</Link>
          <Link to="/login">Login</Link>
          <Link to="/">Home</Link>
        </div>

      </div>
    </div>
  );
}

export default TermsAndConditions;