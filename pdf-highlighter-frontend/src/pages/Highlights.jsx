import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Highlighter,
  FileText,
  Trash2,
  ExternalLink,
  LoaderCircle,
  Search,
  X,
  RefreshCw,
  Sparkles
} from "lucide-react";

import API_BASE_URL from "../utils/api";

import {
  getHighlights,
  deleteHighlight
} from "../utils/highlightApi";

import "../styles/highlights.css";

function Highlights() {
  const [highlights, setHighlights] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const navigate = useNavigate();

  // Load highlights from backend
  const loadHighlights = async () => {
    try {
      setLoading(true);
      setError("");

      const currentUser = JSON.parse(
        localStorage.getItem("currentUser") || "null"
      );

      if (!currentUser?.id) {
        setHighlights([]);
        setError("Please login to view your highlights.");
        return;
      }

      // Fetch user's documents
      const documentsResponse = await fetch(
        `${API_BASE_URL}/documents/user/${currentUser.id}`
      );

      if (!documentsResponse.ok) {
        throw new Error("Unable to load documents.");
      }

      const documents = await documentsResponse.json();

      // Fetch highlights for all documents
      const highlightResults = await Promise.all(
        documents.map(async (document) => {
          const documentHighlights = await getHighlights(document.id);

          return documentHighlights.map((highlight) => ({
            ...highlight,
            text: highlight.selectedText,
            documentName:
              document.originalFileName ||
              document.title ||
              document.name ||
              "PDF Document"
          }));
        })
      );

      const allHighlights = highlightResults.flat();

      // Sort newest first when creation dates are available
      allHighlights.sort((a, b) => {
        return (
          new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0)
        );
      });

      setHighlights(allHighlights);

    } catch (error) {
      console.error("Error loading highlights:", error);
      setError(error.message || "Unable to load highlights.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHighlights();
  }, []);

  // Delete highlight
  const handleDelete = async (highlightId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this highlight?"
    );

    if (!confirmDelete) return;

    try {
      await deleteHighlight(highlightId);

      setHighlights((previous) =>
        previous.filter((item) => item.id !== highlightId)
      );

    } catch (error) {
      console.error("Delete highlight error:", error);
      alert("Unable to delete highlight.");
    }
  };

  // Open PDF at highlighted page
  const openPDF = (highlight) => {
    sessionStorage.setItem(
      "targetPDFPage",
      String(highlight.pageNumber)
    );

    navigate(`/viewer/${highlight.documentId}`);
  };

  // Search highlights
  const filteredHighlights = highlights.filter((highlight) => {
    const searchValue = search.toLowerCase();

    return (
      highlight.text?.toLowerCase().includes(searchValue) ||
      highlight.documentName?.toLowerCase().includes(searchValue)
    );
  });

  // Get unique documents containing highlights
  const uniqueDocuments = new Set(
    highlights.map((item) => item.documentId)
  ).size;

  // Loading screen
  if (loading) {
    return (
      <div className="highlights-page">
        <div className="highlights-loading">
          <div className="highlights-loader">
            <LoaderCircle size={32} />
          </div>

          <h3>Loading your highlights</h3>

          <p>Collecting your saved PDF highlights...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="highlights-page">

      {/* Page Header */}
      <div className="highlights-header">

        <div className="highlights-title-area">
          <div className="highlights-title-icon">
            <Highlighter size={26} />
          </div>

          <div>
            <span className="highlights-eyebrow">
              YOUR COLLECTION
            </span>

            <h1>My Highlights</h1>

            <p>
              All your important PDF passages, organized in one place.
            </p>
          </div>
        </div>

        <button
          className="highlights-refresh-btn"
          onClick={loadHighlights}
          title="Refresh highlights"
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>

      </div>

      {/* Statistics */}
      <div className="highlights-stats">

        <div className="highlights-stat-card">

          <div className="highlights-stat-icon">
            <Highlighter size={23} />
          </div>

          <div>
            <span>Total Highlights</span>
            <h2>{highlights.length}</h2>
            <small>Saved important passages</small>
          </div>

        </div>

        <div className="highlights-stat-card">

          <div className="highlights-stat-icon purple">
            <FileText size={23} />
          </div>

          <div>
            <span>Documents</span>
            <h2>{uniqueDocuments}</h2>
            <small>PDFs with saved highlights</small>
          </div>

        </div>

        <div className="highlights-stat-card">

          <div className="highlights-stat-icon orange">
            <Sparkles size={23} />
          </div>

          <div>
            <span>Search Results</span>
            <h2>{filteredHighlights.length}</h2>
            <small>Matching highlights</small>
          </div>

        </div>

      </div>

      {/* Main Content */}
      <div className="highlights-content">

        <div className="highlights-section-title">

          <div>
            <h2>Saved Highlights</h2>
            <p>Review and revisit your important information.</p>
          </div>

          <span className="highlights-count">
            {highlights.length} Items
          </span>

        </div>

        {/* Search */}
        <div className="highlights-toolbar">

          <div className="highlights-search">
            <Search size={19} />

            <input
              type="text"
              placeholder="Search highlighted text or document..."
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

        {/* Error States */}
        {error ? (

          <div className="highlights-empty highlights-error">
            <FileText size={45} />

            <h3>Unable to load highlights</h3>

            <p>{error}</p>

            <button onClick={loadHighlights}>
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>

        ) : filteredHighlights.length === 0 ? (

          /* Empty State */
          <div className="highlights-empty">

            <div className="highlights-empty-icon">
              <Highlighter size={42} />
            </div>

            <h3>
              {highlights.length === 0
                ? "No Highlights Yet"
                : "No Matching Highlights"}
            </h3>

            <p>
              {highlights.length === 0
                ? "Open a PDF document, select important text and save it as a highlight."
                : "Try searching with another keyword or document name."}
            </p>

            {highlights.length === 0 ? (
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

          /* Highlights List */
          <>
            <div className="highlights-results">
              Showing <strong>{filteredHighlights.length}</strong> of{" "}
              <strong>{highlights.length}</strong> highlights
            </div>

            <div className="highlights-list">

              {filteredHighlights.map((highlight) => (

                <div
                  className="highlight-item-card"
                  key={highlight.id}
                >

                  {/* Highlight Color */}
                  <div
                    className="highlight-item-color"
                    style={{
                      background: highlight.color || "#facc15"
                    }}
                  />

                  <div className="highlight-item-content">

                    {/* Document Name */}
                    <div className="highlight-document-name">

                      <div className="highlight-document-icon">
                        <FileText size={17} />
                      </div>

                      <strong title={highlight.documentName}>
                        {highlight.documentName}
                      </strong>

                      <span className="highlight-pdf-badge">
                        PDF
                      </span>

                    </div>

                    {/* Highlighted TextS */}
                    <div
                      className="highlight-text-container"
                      style={{
                        borderLeftColor: highlight.color || "#facc15"
                      }}
                    >
                      <p className="highlight-item-text">
                        {highlight.text || "No highlighted text available."}
                      </p>
                    </div>

                    {/* Footer */}
                    <div className="highlight-item-footer">

                      <span className="highlight-page-badge">
                        <FileText size={14} />
                        Page {highlight.pageNumber}
                      </span>

                      <button
                        className="highlight-open-btn"
                        onClick={() => openPDF(highlight)}
                      >
                        <ExternalLink size={15} />
                        Open PDF
                      </button>

                    </div>

                  </div>

                  {/* Delete */}
                  <button
                    className="highlight-delete-btn"
                    title="Delete Highlight"
                    aria-label="Delete highlight"
                    onClick={() => handleDelete(highlight.id)}
                  >
                    <Trash2 size={18} />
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

export default Highlights;