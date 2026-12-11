import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  StickyNote,
  Trash2,
  FileText,
  Search,
  ExternalLink,
  RefreshCw,
  X,
  LoaderCircle,
  BookOpen,
  Sparkles,
  CalendarDays
} from "lucide-react";

import {
  getNotesByDocument,
  deleteNote
} from "../utils/noteApi";

import API_BASE_URL from "../utils/api";

import "../styles/notes.css";

function Notes() {

  // Store all notes, search input, loading status and error messages.
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Used to navigate between application pages.
  const navigate = useNavigate();

  // ==========================================
  // LOAD NOTES FROM BACKEND
  // ==========================================

  const loadNotes = async () => {
    try {
      setLoading(true);
      setError("");

      // Get the currently logged-in user's details from localStorage.
      const currentUser = JSON.parse(
        localStorage.getItem("currentUser") || "null"
      );

      // Stop loading notes if the user is not logged in.
      if (!currentUser?.id) {
        setNotes([]);
        setError("Please login to view your notes.");
        return;
      }

      // Fetch all PDF documents belonging to the logged-in user.
      const response = await fetch(
        `${API_BASE_URL}/documents/user/${currentUser.id}`
      );

      if (!response.ok) {
        throw new Error("Unable to load PDF documents.");
      }

      const documents = await response.json();

      // Fetch notes separately for each document.
      // Promise.all waits until all document note requests are completed.
      const notesResults = await Promise.all(
        documents.map(async (document) => {
          const documentNotes = await getNotesByDocument(document.id);

          // Attach the PDF document name to each note for display.
          return documentNotes.map((note) => ({
            ...note,
            documentName:
              document.originalFileName ||
              document.name ||
              document.title ||
              "Unknown PDF"
          }));
        })
      );

      // Combine notes from all documents into a single array.
      const updatedNotes = notesResults.flat();

      // Sort notes by creation date, showing the newest notes first.
      updatedNotes.sort((a, b) => {
        return (
          new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0)
        );
      });

      setNotes(updatedNotes);

    } catch (error) {

      // Log the error and display a message in the application.
      console.error("Notes loading error:", error);
      setError(error.message || "Unable to load notes.");

    } finally {

      // Stop the loading indicator after the request completes.
      setLoading(false);

    }
  };

  // Load the user's notes automatically when the component mounts.
  useEffect(() => {
    loadNotes();
  }, []);

  // ==========================================
  // DELETE NOTE
  // ==========================================

  const handleDelete = async (id) => {

    // Ask the user to confirm before permanently deleting a note.
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this note?"
    );

    if (!confirmDelete) return;

    try {

      // Send the delete request to the backend.
      await deleteNote(id);

      // Remove the deleted note from the current screen.
      setNotes((previousNotes) =>
        previousNotes.filter((note) => note.id !== id)
      );

    } catch (error) {

      // Display an error if the backend cannot delete the note.
      console.error("Note deletion error:", error);
      alert("Unable to delete note.");

    }
  };

  // ==========================================
  // OPEN PDF AT THE NOTE'S PAGE
  // ==========================================

  const openPDF = (note) => {

    // Store the note's page number so the PDF viewer
    // can automatically open the corresponding page.
    sessionStorage.setItem(
      "targetPDFPage",
      String(note.pageNumber)
    );

    // Navigate to the PDF viewer using the document ID.
    navigate(`/viewer/${note.documentId}`);
  };

  // ==========================================
  // SEARCH NOTES
  // ==========================================

  // Filter notes based on note content, selected PDF text or document name.
  const filteredNotes = notes.filter((note) => {
    const searchValue = search.toLowerCase();

    return (
      (note.content || "").toLowerCase().includes(searchValue) ||
      (note.selectedText || "").toLowerCase().includes(searchValue) ||
      (note.documentName || "").toLowerCase().includes(searchValue)
    );
  });

  // ==========================================
  // CALCULATE NOTE STATISTICS
  // ==========================================

  // Count the number of unique PDF documents that contain notes.
  const uniqueDocuments = new Set(
    notes.map((note) => note.documentId)
  ).size;

  // ==========================================
  // FORMAT DATE
  // ==========================================

  const formatDate = (date) => {

    // Return a default message when no date is available.
    if (!date) return "Unknown date";

    const parsedDate = new Date(date);

    // Check whether the provided date is valid.
    if (Number.isNaN(parsedDate.getTime())) {
      return "Unknown date";
    }

    // Display the date in Indian date format.
    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  // ==========================================
  // LOADING SCREEN
  // ==========================================

  // Display a loading screen while notes are being retrieved.
  if (loading) {
    return (
      <div className="notes-page">
        <div className="notes-loading">
          <LoaderCircle size={35} />
          <h3>Loading your notes...</h3>
          <p>Collecting your saved PDF notes.</p>
        </div>
      </div>
    );
  }

  // ==========================================
  // MAIN NOTES PAGE
  // ==========================================

  return (
    <div className="notes-page">

      {/* Page Header: Displays the page title and refresh button. */}
      <div className="notes-heading">

        <div className="notes-title-area">

          <div className="notes-title-icon">
            <StickyNote size={26} />
          </div>

          <div>
            <span className="notes-eyebrow">
              YOUR PERSONAL LIBRARY
            </span>

            <h1>My Notes</h1>

            <p>
              Organize and revisit your personal PDF notes.
            </p>
          </div>

        </div>

        {/* Reload notes from the backend when clicked. */}
        <button
          className="notes-refresh-btn"
          onClick={loadNotes}
          title="Refresh notes"
        >
          <RefreshCw size={17} />
          Refresh
        </button>

      </div>

      {/* ==========================================
          NOTES STATISTICS
          ========================================== */}

      <div className="notes-stats">

        {/* Display the total number of saved notes. */}
        <div className="notes-stat-card">

          <div className="notes-stat-icon">
            <StickyNote size={23} />
          </div>

          <div>
            <span>Total Notes</span>
            <h2>{notes.length}</h2>
            <small>Your saved personal notes</small>
          </div>

        </div>

        {/* Display the number of PDF documents containing notes. */}
        <div className="notes-stat-card">

          <div className="notes-stat-icon purple">
            <BookOpen size={23} />
          </div>

          <div>
            <span>PDF Documents</span>
            <h2>{uniqueDocuments}</h2>
            <small>Documents containing notes</small>
          </div>

        </div>

        {/* Display the number of notes matching the search. */}
        <div className="notes-stat-card">

          <div className="notes-stat-icon green">
            <Search size={23} />
          </div>

          <div>
            <span>Search Results</span>
            <h2>{filteredNotes.length}</h2>
            <small>Matching saved notes</small>
          </div>

        </div>

      </div>

      {/* ==========================================
          MAIN NOTES SECTION
          ========================================== */}

      <div className="notes-main-section">

        {/* Section heading and total note count. */}
        <div className="notes-section-heading">

          <div>
            <h2>All Your Notes</h2>
            <p>
              Your thoughts and important information from PDFs.
            </p>
          </div>

          <span className="notes-count">
            <StickyNote size={16} />
            {notes.length} Notes
          </span>

        </div>

        {/* Search input for filtering saved notes. */}
        <div className="notes-toolbar">

          <div className="notes-search">

            <Search size={19} />

            <input
              type="text"
              placeholder="Search notes, selected text or PDF names..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            {/* Clear the search input when the clear button is clicked. */}
            {search && (
              <button
                onClick={() => setSearch("")}
                title="Clear search"
              >
                <X size={17} />
              </button>
            )}

          </div>

        </div>

        {/* ==========================================
            ERROR, EMPTY AND NOTES LIST STATES
            ========================================== */}

        {error ? (

          // Display an error message when notes cannot be loaded.
          <div className="empty-notes notes-error">

            <FileText size={45} />

            <h2>Unable to load notes</h2>

            <p>{error}</p>

            {/* Retry loading notes from the backend. */}
            <button onClick={loadNotes}>
              <RefreshCw size={16} />
              Try Again
            </button>

          </div>

        ) : filteredNotes.length === 0 ? (

          // Display an appropriate message when no notes are available.
          <div className="empty-notes">

            <div className="empty-notes-icon">
              <StickyNote size={42} />
            </div>

            <h2>
              {notes.length === 0
                ? "No Notes Yet"
                : "No Matching Notes"}
            </h2>

            <p>
              {notes.length === 0
                ? "Open a PDF, select important text and create your first personal note."
                : "We couldn't find any notes matching your search."}
            </p>

            {/* Navigate to documents or clear the search based on the current state. */}
            {notes.length === 0 ? (
              <button onClick={() => navigate("/documents")}>
                <FileText size={17} />
                Browse Documents
              </button>
            ) : (
              <button onClick={() => setSearch("")}>
                <X size={17} />
                Clear Search
              </button>
            )}

          </div>

        ) : (

          // Display all notes matching the current search.
          <>

            {/* Show how many notes match the search. */}
            <div className="notes-results">
              Showing <strong>{filteredNotes.length}</strong> of{" "}
              <strong>{notes.length}</strong> notes
            </div>

            {/* Render each saved note as an individual card. */}
            <div className="notes-grid">

              {filteredNotes.map((note) => (

                <div className="note-card" key={note.id}>

                  {/* Card Header: Displays the note icon, type and delete action. */}
                  <div className="note-card-heading">

                    <div className="note-card-icon">
                      <StickyNote size={22} />
                    </div>

                    <span className="note-type-badge">
                      PERSONAL NOTE
                    </span>

                    {/* Delete the selected note. */}
                    <button
                      className="delete-note-btn"
                      onClick={() => handleDelete(note.id)}
                      title="Delete Note"
                      aria-label="Delete note"
                    >
                      <Trash2 size={17} />
                    </button>

                  </div>

                  {/* Note Content: Displays the user's saved explanation. */}
                  <div className="note-card-body">

                    <h3>My Note</h3>

                    <p className="note-card-content">
                      {note.content || "No note content available."}
                    </p>

                  </div>

                  {/* Selected Text: Shows the original PDF text linked to the note. */}
                  <div className="note-reference">

                    <strong>
                      <Sparkles size={14} />
                      Selected Text
                    </strong>

                    <p>
                      {note.selectedText || "No selected text available."}
                    </p>

                  </div>

                  {/* PDF Reference: Displays the document associated with the note. */}
                  <div className="note-document">

                    <FileText size={17} />

                    <span title={note.documentName}>
                      {note.documentName}
                    </span>

                  </div>

                  {/* Metadata: Displays the PDF page number and note creation date. */}
                  <div className="note-card-footer">

                    <span>
                      <BookOpen size={14} />
                      Page {note.pageNumber}
                    </span>

                    <span>
                      <CalendarDays size={14} />
                      {formatDate(note.createdAt)}
                    </span>

                  </div>

                  {/* Open the associated PDF at the page where the note was created. */}
                  <button
                    className="open-note-pdf-btn"
                    onClick={() => openPDF(note)}
                  >
                    <span>Open PDF</span>
                    <ExternalLink size={16} />
                  </button>

                </div>

              ))}

            </div>

          </>

        )}

      </div>

    </div>
  );
}

export default Notes;