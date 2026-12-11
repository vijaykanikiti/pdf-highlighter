import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
  FileText,
  Highlighter,
  NotebookPen,
  Upload,
  ArrowRight,
  Sparkles,
  MoreVertical,
  FilePlus,
  BookOpen,
  Activity,
  LoaderCircle,
  Clock3,
  CalendarDays,
  ArrowUpRight,
  BrainCircuit,
  FolderOpen
} from "lucide-react";

import API_BASE_URL from "../utils/api";

import "../styles/dashboard.css";

const Dashboard = () => {

  // Retrieve the currently logged-in user's information from localStorage.
  const currentUser = JSON.parse(
    localStorage.getItem("currentUser") || "{}"
  );

  // Display the user's name in the dashboard welcome message.
  const userName = currentUser.name || "User";

  // Store the user's PDF documents and recently created notes.
  const [documents, setDocuments] = useState([]);
  const [recentNotes, setRecentNotes] = useState([]);

  // Store the total number of highlights and notes.
  const [totalHighlights, setTotalHighlights] = useState(0);
  const [totalNotes, setTotalNotes] = useState(0);

  // Manage the dashboard loading state and API error messages.
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Get the current date for displaying it in the dashboard.
  const today = new Date();

  // Format the current date into a readable string.
  const formattedDate = today.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric"
  });

  // Return a greeting based on the current time of day.
  const getGreeting = () => {

    const hour = today.getHours();

    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";

    return "Good evening";

  };

  // Convert a date value into a readable date format.
  const formatDate = (dateValue) => {

    // Display a default value if the date is unavailable.
    if (!dateValue) return "Recently";

    const date = new Date(dateValue);

    // Handle invalid date values.
    if (isNaN(date.getTime())) return "Recently";

    return date.toLocaleDateString("en-US", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });

  };

  // Load the user's documents, highlights, and notes when the dashboard opens.
  useEffect(() => {

    const loadDashboard = async () => {

      try {

        // Start loading and clear any previous error message.
        setLoading(true);
        setError("");

        // Check whether a valid user session is available.
        if (!currentUser.id) {
          throw new Error(
            "User session not found. Please login again."
          );
        }

        // 1. Fetch all PDF documents belonging to the logged-in user.
        const documentResponse = await fetch(
          `${API_BASE_URL}/documents/user/${currentUser.id}`
        );

        if (!documentResponse.ok) {
          throw new Error("Unable to load documents.");
        }

        const documentData = await documentResponse.json();

        // Ensure the API response contains an array of documents.
        const userDocuments = Array.isArray(documentData)
          ? documentData
          : [];

        // Sort documents by upload or creation date, newest first.
        const sortedDocuments = userDocuments
          .slice()
          .sort((a, b) => {

            return new Date(
              b.uploadedAt || b.createdAt || 0
            ) - new Date(
              a.uploadedAt || a.createdAt || 0
            );

          });

        setDocuments(sortedDocuments);

        // 2. Fetch highlights for each document.
        const highlightResults = await Promise.all(

          userDocuments.map(async (doc) => {

            try {

              const response = await fetch(
                `${API_BASE_URL}/highlights/document/${doc.id}`
              );

              // Return an empty array if the request is unsuccessful.
              if (!response.ok) return [];

              const data = await response.json();

              // Ensure the response contains an array of highlights.
              return Array.isArray(data) ? data : [];

            } catch {

              // Prevent one failed highlights request from stopping the dashboard.
              return [];

            }

          })

        );

        // 3. Fetch notes for each document.
        const noteResults = await Promise.all(

          userDocuments.map(async (doc) => {

            try {

              const response = await fetch(
                `${API_BASE_URL}/notes/document/${doc.id}`
              );

              // Return an empty array if the request is unsuccessful.
              if (!response.ok) return [];

              const data = await response.json();

              // Ensure the response contains an array of notes.
              return Array.isArray(data) ? data : [];

            } catch {

              // Prevent one failed notes request from stopping the dashboard.
              return [];

            }

          })

        );

        // 4. Combine highlights from all documents and calculate their total.
        const allHighlights = highlightResults.flat();

        setTotalHighlights(allHighlights.length);

        // 5. Combine notes from all documents and calculate their total.
        const allNotes = noteResults.flat();

        setTotalNotes(allNotes.length);

        // 6. Prepare the three most recently created notes for display.
        const sortedNotes = allNotes

          .map((note) => {

            // Find the document associated with the current note.
            const document = userDocuments.find(
              (doc) =>
                Number(doc.id) === Number(note.documentId)
            );

            // Attach the document name to the note for display.
            return {

              ...note,

              documentName:
                document?.originalFileName ||
                document?.title ||
                document?.name ||
                "PDF Document"

            };

          })

          // Sort notes by creation date, newest first.
          .sort((a, b) => {

            return new Date(b.createdAt || 0) -
              new Date(a.createdAt || 0);

          });

        // Display only the three most recent notes.
        setRecentNotes(sortedNotes.slice(0, 3));

      } catch (err) {

        // Log the error and display a readable message on the dashboard.
        console.error("Dashboard error:", err);

        setError(
          err.message || "Failed to load dashboard data."
        );

      } finally {

        // Stop the loading indicator after the requests finish.
        setLoading(false);

      }

    };

    // Execute the dashboard data-loading function.
    loadDashboard();

  }, [currentUser.id]);

  // Return a color class for document icons based on their list position.
  const getDocumentColor = (index) => {

    const colors = ["blue", "purple", "orange"];

    return colors[index % colors.length];

  };

  // Convert the document size from bytes into KB or MB for display.
  const formatFileSize = (size) => {

    // Display a default label if the file size is unavailable.
    if (!size) return "PDF Document";

    // Return the original value if the size is already formatted as text.
    if (typeof size === "string") return size;

    // Convert bytes into kilobytes for smaller files.
    if (size < 1024 * 1024) {
      return `${(size / 1024).toFixed(1)} KB`;
    }

    // Convert bytes into megabytes for larger files.
    return `${(size / (1024 * 1024)).toFixed(2)} MB`;

  };

  return (

    <div className="dashboard-page">

      {/* =====================================
          WELCOME SECTION
          Displays the greeting, current date, and dashboard shortcuts.
      ===================================== */}

      <section className="dashboard-hero">

        <div className="dashboard-hero-content">

          <div className="dashboard-date">
            <CalendarDays size={15} />
            {formattedDate}
          </div>

          <h1>
            {getGreeting()}, {userName}! 👋
          </h1>

          <p>
            Welcome to your workspace. Organize your documents,
            save important insights and make your reading smarter.
          </p>

          <div className="dashboard-hero-actions">

            {/* Navigate to the PDF upload page. */}
            <Link
              to="/upload"
              className="dashboard-upload-btn"
            >

              <Upload size={18} />

              Upload New PDF

              <ArrowRight size={17} />

            </Link>

            {/* Navigate to the user's document library. */}
            <Link
              to="/documents"
              className="dashboard-secondary-btn"
            >

              <FolderOpen size={18} />

              My Documents

            </Link>

          </div>

        </div>

        {/* Decorative illustration representing smart PDF reading. */}
        <div className="dashboard-hero-visual">

          <div className="hero-decoration hero-circle-one"></div>
          <div className="hero-decoration hero-circle-two"></div>

          <div className="hero-document-card">

            <div className="hero-document-icon">
              <FileText size={35} />
            </div>

            <div className="hero-document-lines">
              <span></span>
              <span></span>
              <span></span>
            </div>

            <div className="hero-document-highlight">
              <Sparkles size={15} />
              Smart Reading
            </div>

          </div>

          {/* Floating icons used in the dashboard illustration. */}
          <div className="hero-floating-icon hero-float-one">
            <Highlighter size={21} />
          </div>

          <div className="hero-floating-icon hero-float-two">
            <NotebookPen size={21} />
          </div>

          <div className="hero-floating-icon hero-float-three">
            <BrainCircuit size={21} />
          </div>

        </div>

      </section>

      {/* Display an error message if dashboard data could not be loaded. */}
      {error && (

        <div className="dashboard-error">
          {error}
        </div>

      )}

      {/* =====================================
          STATISTICS
          Displays document, highlight, note, and AI tool information.
      ===================================== */}

      <section className="dashboard-section">

        <div className="dashboard-section-heading">

          <div>
            <span className="section-eyebrow">
              OVERVIEW
            </span>

            <h2>Your Workspace</h2>

            <p>Track your document management activity.</p>
          </div>

        </div>

        <div className="dashboard-stats">

          {/* Total number of PDF documents uploaded by the user. */}
          <div className="stat-card">

            <div className="stat-card-top">

              <div className="stat-icon blue-icon">
                <FileText size={23} />
              </div>

              <span className="stat-label">
                DOCUMENTS
              </span>

            </div>

            <h2>
              {loading ? "..." : documents.length}
            </h2>

            <p>Total PDF documents</p>

            <div className="stat-card-footer">
              <FolderOpen size={14} />
              Your document library
            </div>

          </div>

          {/* Total number of saved text highlights. */}
          <div className="stat-card">

            <div className="stat-card-top">

              <div className="stat-icon purple-icon">
                <Highlighter size={23} />
              </div>

              <span className="stat-label">
                HIGHLIGHTS
              </span>

            </div>

            <h2>
              {loading ? "..." : totalHighlights}
            </h2>

            <p>Total saved highlights</p>

            <div className="stat-card-footer">
              <Sparkles size={14} />
              Important information
            </div>

          </div>

          {/* Total number of saved notes. */}
          <div className="stat-card">

            <div className="stat-card-top">

              <div className="stat-icon orange-icon">
                <NotebookPen size={23} />
              </div>

              <span className="stat-label">
                NOTES
              </span>

            </div>

            <h2>
              {loading ? "..." : totalNotes}
            </h2>

            <p>Total saved notes</p>

            <div className="stat-card-footer">
              <BookOpen size={14} />
              Your personal notes
            </div>

          </div>

          {/* Shortcut information about the available AI tools. */}
          <div className="stat-card">

            <div className="stat-card-top">

              <div className="stat-icon green-icon">
                <BrainCircuit size={23} />
              </div>

              <span className="stat-label">
                AI TOOLS
              </span>

            </div>

            <h2>AI</h2>

            <p>Smart document tools</p>

            <div className="stat-card-footer">
              <Sparkles size={14} />
              Explore AI summaries
            </div>

          </div>

        </div>

      </section>

      {/* =====================================
          QUICK ACTIONS
          Provides direct navigation to commonly used features.
      ===================================== */}

      <section className="dashboard-section quick-actions-section">

        <div className="dashboard-section-heading">

          <div>

            <span className="section-eyebrow">
              GET STARTED
            </span>

            <h2>Quick Actions</h2>

            <p>Everything you need, just one click away.</p>

          </div>

        </div>

        <div className="quick-actions-grid">

          {/* Quick link for uploading a new PDF. */}
          <Link
            to="/upload"
            className="quick-action-card"
          >

            <div className="quick-action-icon upload-action">
              <FilePlus size={23} />
            </div>

            <div className="quick-action-info">

              <h4>Upload PDF</h4>

              <p>Add a new document to your library.</p>

            </div>

            <div className="quick-action-arrow">
              <ArrowUpRight size={19} />
            </div>

          </Link>

          {/* Quick link for opening the document library. */}
          <Link
            to="/documents"
            className="quick-action-card"
          >

            <div className="quick-action-icon read-action">
              <BookOpen size={23} />
            </div>

            <div className="quick-action-info">

              <h4>Read Documents</h4>

              <p>Open and continue reading your PDFs.</p>

            </div>

            <div className="quick-action-arrow">
              <ArrowUpRight size={19} />
            </div>

          </Link>

          {/* Quick link for accessing saved notes. */}
          <Link
            to="/notes"
            className="quick-action-card"
          >

            <div className="quick-action-icon notes-action">
              <NotebookPen size={23} />
            </div>

            <div className="quick-action-info">

              <h4>My Notes</h4>

              <p>Access your saved notes and ideas.</p>

            </div>

            <div className="quick-action-arrow">
              <ArrowUpRight size={19} />
            </div>

          </Link>

        </div>

      </section>

      {/* =====================================
          DOCUMENTS AND NOTES
          Displays the user's recently uploaded PDFs and saved notes.
      ===================================== */}

      <section className="dashboard-content-grid">

        {/* RECENT DOCUMENTS PANEL */}

        <div className="dashboard-panel">

          <div className="panel-header">

            <div>

              <span className="section-eyebrow">
                YOUR LIBRARY
              </span>

              <h2>Recent Documents</h2>

              <p>Recently uploaded PDF documents.</p>

            </div>

            {/* Navigate to the complete document list. */}
            <Link
              to="/documents"
              className="panel-view-all"
            >
              View All
              <ArrowRight size={15} />
            </Link>

          </div>

          <div className="recent-documents">

            {/* Show a loading indicator while documents are being fetched. */}
            {loading ? (

              <div className="dashboard-loading">
                <LoaderCircle className="loading-spinner" size={22} />
                Loading documents...
              </div>

            ) : documents.length === 0 ? (

              // Display an empty state when the user has no uploaded PDFs.
              <div className="dashboard-empty">

                <div className="empty-icon">
                  <FileText size={30} />
                </div>

                <h4>No documents yet</h4>

                <p>Upload your first PDF to get started.</p>

                <Link to="/upload">
                  Upload PDF <ArrowRight size={15} />
                </Link>

              </div>

            ) : (

              // Display the four most recently uploaded documents.
              documents.slice(0, 4).map((doc, index) => (

                <div
                  className="document-row"
                  key={doc.id}
                >

                  {/* Assign a color to the document icon. */}
                  <div
                    className={`document-icon ${getDocumentColor(index)}`}
                  >
                    <FileText size={23} />
                  </div>

                  <div className="document-info">

                    {/* Display the available document name. */}
                    <h4>
                      {doc.originalFileName ||
                        doc.title ||
                        doc.name ||
                        "Untitled PDF"}
                    </h4>

                    <div className="document-meta">

                      {/* Display document size, page count, and upload date. */}
                      <span>
                        {formatFileSize(
                          doc.fileSize || doc.size
                        )}
                      </span>

                      <span className="meta-dot"></span>

                      <span>
                        {doc.pageCount || doc.pages || "—"} Pages
                      </span>

                      <span className="meta-dot"></span>

                      <span>
                        {formatDate(
                          doc.uploadedAt || doc.createdAt
                        )}
                      </span>

                    </div>

                  </div>

                  {/* Navigate to the document list. */}
                  <Link
                    to="/documents"
                    className="document-more"
                    aria-label="View documents"
                  >
                    <MoreVertical size={19} />
                  </Link>

                </div>

              ))

            )}

          </div>

        </div>

        {/* RECENT NOTES PANEL */}

        <div className="dashboard-panel">

          <div className="panel-header">

            <div>

              <span className="section-eyebrow">
                YOUR IDEAS
              </span>

              <h2>Recent Notes</h2>

              <p>Your latest saved notes.</p>

            </div>

            {/* Navigate to the complete notes page. */}
            <Link
              to="/notes"
              className="panel-view-all"
            >
              View All
              <ArrowRight size={15} />
            </Link>

          </div>

          <div className="recent-notes">

            {/* Show a loading indicator while notes are being fetched. */}
            {loading ? (

              <div className="dashboard-loading">
                <LoaderCircle className="loading-spinner" size={22} />
                Loading notes...
              </div>

            ) : recentNotes.length === 0 ? (

              // Display an empty state when no notes are available.
              <div className="dashboard-empty">

                <div className="empty-icon">
                  <NotebookPen size={30} />
                </div>

                <h4>No notes available</h4>

                <p>Your saved notes will appear here.</p>

                <Link to="/notes">
                  View Notes <ArrowRight size={15} />
                </Link>

              </div>

            ) : (

              // Display the recently saved notes.
              recentNotes.map((note) => (

                <div
                  className="note-row"
                  key={note.id}
                >

                  <div className="note-icon">
                    <NotebookPen size={20} />
                  </div>

                  <div className="note-content">

                    {/* Display selected text or the related document name. */}
                    <h4>
                      {note.selectedText ||
                        note.documentName}
                    </h4>

                    {/* Display the saved note content. */}
                    <p>
                      {note.content || "No note content"}
                    </p>

                    <div className="note-meta">

                      <span>
                        {note.documentName}
                      </span>

                      <span className="meta-dot"></span>

                      <span>
                        {formatDate(note.createdAt)}
                      </span>

                    </div>

                  </div>

                </div>

              ))

            )}

          </div>

        </div>

      </section>

      {/* =====================================
          RECENT ACTIVITY
          Displays the latest document, note, and highlight activities.
      ===================================== */}

      <section className="dashboard-panel activity-panel">

        <div className="panel-header">

          <div>

            <span className="section-eyebrow">
              WORKSPACE UPDATES
            </span>

            <h2>Recent Activity</h2>

            <p>Your latest document activities.</p>

          </div>

          <div className="activity-header-icon">
            <Activity size={21} />
          </div>

        </div>

        <div className="activity-list">

          {/* Display a loading indicator while dashboard data is loading. */}
          {loading ? (

            <div className="dashboard-loading">
              <LoaderCircle className="loading-spinner" size={22} />
              Loading activities...
            </div>

          ) : (

            <>

              {/* Display the most recently uploaded document activity. */}
              {documents.length > 0 && (

                <div className="activity-row">

                  <div className="activity-icon activity-upload">
                    <Upload size={17} />
                  </div>

                  <div className="activity-info">

                    <p>
                      Uploaded{" "}
                      <strong>
                        {documents[0].originalFileName ||
                          documents[0].title ||
                          documents[0].name ||
                          "a PDF document"}
                      </strong>
                    </p>

                    <span>
                      <Clock3 size={12} />
                      {formatDate(
                        documents[0].uploadedAt ||
                        documents[0].createdAt
                      )}
                    </span>

                  </div>

                  <span className="activity-status">
                    Uploaded
                  </span>

                </div>

              )}

              {/* Display the latest note activity. */}
              {recentNotes.length > 0 && (

                <div className="activity-row">

                  <div className="activity-icon activity-note">
                    <NotebookPen size={17} />
                  </div>

                  <div className="activity-info">

                    <p>
                      Added a new note to your workspace.
                    </p>

                    <span>
                      <Clock3 size={12} />
                      {formatDate(recentNotes[0].createdAt)}
                    </span>

                  </div>

                  <span className="activity-status">
                    Note Added
                  </span>

                </div>

              )}

              {/* Display the total number of saved highlights. */}
              {totalHighlights > 0 && (

                <div className="activity-row">

                  <div className="activity-icon activity-highlight">
                    <Highlighter size={17} />
                  </div>

                  <div className="activity-info">

                    <p>
                      Saved{" "}
                      <strong>{totalHighlights} highlights</strong>
                      {" "}in your documents.
                    </p>

                    <span>
                      <Clock3 size={12} />
                      Your workspace
                    </span>

                  </div>

                  <span className="activity-status">
                    Saved
                  </span>

                </div>

              )}

              {/* Display a message when there is no activity to show. */}
              {documents.length === 0 &&
                recentNotes.length === 0 &&
                totalHighlights === 0 && (

                  <div className="activity-empty">
                    <Activity size={23} />
                    <p>No recent activities available.</p>
                  </div>

                )}

            </>

          )}

        </div>

      </section>

      {/* Dashboard footer with copyright and project tagline. */}
      <div className="dashboard-footer">

        <p>
          © 2026 PDFManager. All rights reserved.
        </p>

        <p>
          Read Smarter. Learn Better.
          <Sparkles size={14} />
        </p>

      </div>

    </div>

  );

};

export default Dashboard;