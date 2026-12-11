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

  // Store all highlights retrieved from the backend.
  const [highlights, setHighlights] = useState([]);

  // Track whether the highlights are currently loading.
  const [loading, setLoading] = useState(true);

  // Store error messages when an API request fails.
  const [error, setError] = useState("");

  // Store the search keyword entered by the user.
  const [search, setSearch] = useState("");

  // Used to navigate between application pages.
  const navigate = useNavigate();

  // Fetch highlights belonging to all documents of the logged-in user.
  const loadHighlights = async () => {
    try {
      setLoading(true);
      setError("");

      // Retrieve the currently logged-in user's session information.
      const currentUser = JSON.parse(
        localStorage.getItem("currentUser") || "null"
      );

      // Stop loading if the user is not logged in.
      if (!currentUser?.id) {
        setHighlights([]);
        setError("Please login to view your highlights.");
        return;
      }

      // Fetch all PDF documents uploaded by the current user.
      const documentsResponse = await fetch(
        `${API_BASE_URL}/documents/user/${currentUser.id}`
      );

      // Handle unsuccessful document retrieval.
      if (!documentsResponse.ok) {
        throw new Error("Unable to load documents.");
      }

      const documents = await documentsResponse.json();

      // Fetch highlights for each document simultaneously.
      const highlightResults = await Promise.all(
        documents.map(async (document) => {
          const documentHighlights = await getHighlights(document.id);

          // Attach the selected text and document name to each highlight.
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

      // Combine the highlights from all documents into one array.
      const allHighlights = highlightResults.flat();

      // Sort highlights by creation date, displaying the newest first.
      allHighlights.sort((a, b) => {
        return (
          new Date(b.createdAt || 0) -
          new Date(a.createdAt || 0)
        );
      });

      // Update the highlights displayed on the page.
      setHighlights(allHighlights);

    } catch (error) {
      // Log the error and display a user-friendly message.
      console.error("Error loading highlights:", error);
      setError(error.message || "Unable to load highlights.");
    } finally {
      // Stop the loading indicator after the request completes.
      setLoading(false);
    }
  };

  // Load highlights automatically when the component first renders.
  useEffect(() => {
    loadHighlights();
  }, []);

  // Delete a selected highlight after user confirmation.
  const handleDelete = async (highlightId) => {

    // Ask the user to confirm before permanently deleting the highlight.
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this highlight?"
    );

    if (!confirmDelete) return;

    try {
      // Send the delete request to the backend.
      await deleteHighlight(highlightId);

      // Remove the deleted highlight from the displayed list.
      setHighlights((previous) =>
        previous.filter((item) => item.id !== highlightId)
      );

    } catch (error) {
      // Display an error if the deletion request fails.
      console.error("Delete highlight error:", error);
      alert("Unable to delete highlight.");
    }
  };

  // Navigate to the PDF viewer and open the page containing the highlight.
  const openPDF = (highlight) => {

    // Store the target page number for the PDF viewer.
    sessionStorage.setItem(
      "targetPDFPage",
      String(highlight.pageNumber)
    );

    // Navigate to the selected document.
    navigate(`/viewer/${highlight.documentId}`);
  };

  // Filter highlights based on the selected text or document name.
  const filteredHighlights = highlights.filter((highlight) => {
    const searchValue = search.toLowerCase();

    return (
      highlight.text?.toLowerCase().includes(searchValue) ||
      highlight.documentName?.toLowerCase().includes(searchValue)
    );
  });

  // Calculate the number of unique documents containing highlights.
  const uniqueDocuments = new Set(
    highlights.map((item) => item.documentId)
  ).size;

  // Display a loading screen while retrieving highlights.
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

      {/* Page Header: Displays the page title and refresh action. */}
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

        {/* Reload highlights from the backend. */}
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

      {/* Statistics: Shows highlight, document, and search result counts. */}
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

      {/* Main Content: Contains the search bar and saved highlights. */}
      <div className="highlights-content">

        {/* Section heading and total highlight count. */}
        <div className="highlights-section-title">

          <div>
            <h2>Saved Highlights</h2>
            <p>Review and revisit your important information.</p>
          </div>

          <span className="highlights-count">
            {highlights.length} Items
          </span>

        </div>

        {/* Search: Allows users to find highlights by text or document name. */}
        <div className="highlights-toolbar">

          <div className="highlights-search">
            <Search size={19} />

            <input
              type="text"
              placeholder="Search highlighted text or document..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            {/* Display a clear button when the search field is not empty. */}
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

        {/* Display an error message when data cannot be loaded. */}
        {error ? (

          <div className="highlights-empty highlights-error">
            <FileText size={45} />

            <h3>Unable to load highlights</h3>

            <p>{error}</p>

            {/* Retry the request if loading fails. */}
            <button onClick={loadHighlights}>
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>

        ) : filteredHighlights.length === 0 ? (

          /* Empty State: Displayed when no highlights match the current search. */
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

            {/* Navigate to documents or clear the current search. */}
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

          /* Highlights List: Display all highlights matching the search. */
          <>
            <div className="highlights-results">
              Showing <strong>{filteredHighlights.length}</strong> of{" "}
              <strong>{highlights.length}</strong> highlights
            </div>

            <div className="highlights-list">

              {/* Render each highlight as an individual card. */}
              {filteredHighlights.map((highlight) => (

                <div
                  className="highlight-item-card"
                  key={highlight.id}
                >

                  {/* Display the saved highlight color. */}
                  <div
                    className="highlight-item-color"
                    style={{
                      background: highlight.color || "#facc15"
                    }}
                  />

                  <div className="highlight-item-content">

                    {/* Display the name of the PDF containing the highlight. */}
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

                    {/* Display the text selected and saved by the user. */}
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

                    {/* Display the PDF page number and open-document action. */}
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

                  {/* Delete button: Removes the selected highlight. */}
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