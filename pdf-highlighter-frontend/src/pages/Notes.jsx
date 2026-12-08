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
  const [notes, setNotes] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  // Load notes from backend
  const loadNotes = async () => {
    try {
      setLoading(true);
      setError("");

      const currentUser = JSON.parse(
        localStorage.getItem("currentUser") || "null"
      );

      if (!currentUser?.id) {
        setNotes([]);
        setError("Please login to view your notes.");
        return;
      }

      // Fetch user's PDF documents
      const response = await fetch(
        `${API_BASE_URL}/documents/user/${currentUser.id}`
      );

      if (!response.ok) {
        throw new Error("Unable to load PDF documents.");
      }

      const documents = await response.json();

      // Fetch notes for every document
      const notesResults = await Promise.all(
        documents.map(async (document) => {
          const documentNotes = await getNotesByDocument(document.id);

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

      const updatedNotes = notesResults.flat();

      // Sort newest notes first
      updatedNotes.sort((a, b) => {
        return (
          new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0)
        );
      });

      setNotes(updatedNotes);

    } catch (error) {
      console.error("Notes loading error:", error);
      setError(error.message || "Unable to load notes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotes();
  }, []);

  // Delete note
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this note?"
    );

    if (!confirmDelete) return;

    try {
      await deleteNote(id);

      setNotes((previousNotes) =>
        previousNotes.filter((note) => note.id !== id)
      );

    } catch (error) {
      console.error("Note deletion error:", error);
      alert("Unable to delete note.");
    }
  };

  // Open PDF at the note's page
  const openPDF = (note) => {
    sessionStorage.setItem(
      "targetPDFPage",
      String(note.pageNumber)
    );

    navigate(`/viewer/${note.documentId}`);
  };

  // Search notes
  const filteredNotes = notes.filter((note) => {
    const searchValue = search.toLowerCase();

    return (
      (note.content || "").toLowerCase().includes(searchValue) ||
      (note.selectedText || "").toLowerCase().includes(searchValue) ||
      (note.documentName || "").toLowerCase().includes(searchValue)
    );
  });

  // Unique documents containing notes
  const uniqueDocuments = new Set(
    notes.map((note) => note.documentId)
  ).size;

  // Format date
  const formatDate = (date) => {
    if (!date) return "Unknown date";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Unknown date";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  };

  // Loading screen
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

  return (
    <div className="notes-page">

      {/* Page Header */}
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

        <button
          className="notes-refresh-btn"
          onClick={loadNotes}
          title="Refresh notes"
        >
          <RefreshCw size={17} />
          Refresh
        </button>

      </div>

      {/* Statistics */}
      <div className="notes-stats">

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

      {/* Main Notes Section */}
      <div className="notes-main-section">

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

        {/* Search */}
        <div className="notes-toolbar">

          <div className="notes-search">

            <Search size={19} />

            <input
              type="text"
              placeholder="Search notes, selected text or PDF names..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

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

        {/* Error */}
        {error ? (

          <div className="empty-notes notes-error">

            <FileText size={45} />

            <h2>Unable to load notes</h2>

            <p>{error}</p>

            <button onClick={loadNotes}>
              <RefreshCw size={16} />
              Try Again
            </button>

          </div>

        ) : filteredNotes.length === 0 ? (

          /* Empty State */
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

          /* Notes List */
          <>

            <div className="notes-results">
              Showing <strong>{filteredNotes.length}</strong> of{" "}
              <strong>{notes.length}</strong> notes
            </div>

            <div className="notes-grid">

              {filteredNotes.map((note) => (

                <div className="note-card" key={note.id}>

                  {/* Card Header */}
                  <div className="note-card-heading">

                    <div className="note-card-icon">
                      <StickyNote size={22} />
                    </div>

                    <span className="note-type-badge">
                      PERSONAL NOTE
                    </span>

                    <button
                      className="delete-note-btn"
                      onClick={() => handleDelete(note.id)}
                      title="Delete Note"
                      aria-label="Delete note"
                    >
                      <Trash2 size={17} />
                    </button>

                  </div>

                  {/* Note Content */}
                  <div className="note-card-body">

                    <h3>My Note</h3>

                    <p className="note-card-content">
                      {note.content || "No note content available."}
                    </p>

                  </div>

                  {/* Selected Text */}
                  <div className="note-reference">

                    <strong>
                      <Sparkles size={14} />
                      Selected Text
                    </strong>

                    <p>
                      {note.selectedText || "No selected text available."}
                    </p>

                  </div>

                  {/* PDF Reference */}
                  <div className="note-document">

                    <FileText size={17} />

                    <span title={note.documentName}>
                      {note.documentName}
                    </span>

                  </div>

                  {/* Metadata */}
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

                  {/* Open PDF */}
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