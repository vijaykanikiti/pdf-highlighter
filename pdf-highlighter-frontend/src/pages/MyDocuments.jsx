import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  FileText,
  Upload,
  Search,
  FolderOpen,
  RefreshCw,
  File,
  X,
  ArrowUpDown
} from "lucide-react";

import PDFCard from "../components/PDFCard";
import API_BASE_URL from "../utils/api";

import "../styles/documents.css";

function MyDocuments() {

  // Stores the list of PDF documents retrieved from the backend.
  const [documents, setDocuments] = useState([]);

  // Stores the search keyword entered by the user.
  const [search, setSearch] = useState("");

  // Controls the document sorting order.
  const [sortBy, setSortBy] = useState("newest");

  // Tracks whether the document loading request is in progress.
  const [loading, setLoading] = useState(true);

  // Stores error messages if document operations fail.
  const [error, setError] = useState("");

  // Provides navigation to other application pages.
  const navigate = useNavigate();

  // Retrieves the logged-in user's PDF documents from the Spring Boot backend.
  const loadDocuments = async () => {
    try {

      // Enables the loading state and clears previous errors.
      setLoading(true);
      setError("");

      // Retrieves the currently logged-in user's information from local storage.
      const currentUser = JSON.parse(
        localStorage.getItem("currentUser") || "null"
      );

      // Checks whether a valid user session is available.
      if (!currentUser || !currentUser.id) {
        setDocuments([]);
        setError("Please login to view your documents.");
        return;
      }

      // Requests all documents belonging to the logged-in user.
      const response = await fetch(
        `${API_BASE_URL}/documents/user/${currentUser.id}`
      );

      // Handles unsuccessful responses from the document API.
      if (!response.ok) {
        throw new Error("Unable to fetch documents.");
      }

      // Converts the backend JSON response into a JavaScript array.
      const data = await response.json();

      // Standardizes document properties to support different backend field names.
      const formattedDocuments = data.map((doc) => ({
        ...doc,
        id: doc.id,
        name: doc.originalFileName || doc.title || doc.name,
        size: doc.fileSize ?? doc.size ?? 0,
        uploadDate: doc.uploadedAt || doc.uploadDate
      }));

      // Updates the document list displayed in the application.
      setDocuments(formattedDocuments);

    } catch (error) {

      // Logs document loading errors for debugging.
      console.error("Unable to load documents:", error);

      // Displays the error message in the interface.
      setError(error.message);

    } finally {

      // Stops the loading indicator after the request completes.
      setLoading(false);

    }
  };

  // Loads the user's documents automatically when the component is mounted.
  useEffect(() => {
    loadDocuments();
  }, []);

  // Deletes the selected PDF document from the backend and updates the UI.
  const handleDelete = async (id) => {

    // Requests confirmation before permanently deleting the document.
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this PDF?"
    );

    // Stops the deletion process if the user cancels the confirmation.
    if (!confirmDelete) return;

    try {

      // Sends a DELETE request for the selected document.
      const response = await fetch(
        `${API_BASE_URL}/documents/${id}`,
        {
          method: "DELETE"
        }
      );

      // Handles unsuccessful document deletion responses.
      if (!response.ok) {
        throw new Error("Unable to delete PDF.");
      }

      // Removes the deleted document from the currently displayed list.
      setDocuments((previousDocuments) =>
        previousDocuments.filter((pdf) => pdf.id !== id)
      );

      // Displays a confirmation message after successful deletion.
      alert("PDF deleted successfully!");

    } catch (error) {

      // Logs deletion errors and informs the user.
      console.error("Delete error:", error);
      alert(error.message);

    }
  };

  // Filters documents by name and sorts the matching results.
  const filteredDocuments = documents
    .filter((pdf) =>
      pdf.name?.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {

      // Sorts documents from oldest to newest.
      if (sortBy === "oldest") {
        return new Date(a.uploadDate || 0) -
          new Date(b.uploadDate || 0);
      }

      // Sorts document names alphabetically from A to Z.
      if (sortBy === "name") {
        return (a.name || "").localeCompare(b.name || "");
      }

      // Uses newest-first sorting as the default option.
      return new Date(b.uploadDate || 0) -
        new Date(a.uploadDate || 0);
    });

  // Converts file size from bytes into KB or MB for display.
  const formatFileSize = (bytes) => {

    // Returns zero KB when the file size is unavailable or zero.
    if (!bytes) return "0 KB";

    const size = Number(bytes);

    // Displays file sizes below 1 MB in kilobytes.
    if (size < 1024 * 1024) {
      return `${(size / 1024).toFixed(1)} KB`;
    }

    // Displays larger file sizes in megabytes.
    return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="documents-page">

      {/* PAGE HEADER: Displays the page title and document management actions. */}
      <div className="documents-heading">
        <div className="documents-title-area">
          <div className="documents-title-icon">
            <FolderOpen size={25} />
          </div>

          <div>
            <span className="documents-eyebrow">
              YOUR LIBRARY
            </span>

            <h1>My Documents</h1>

            <p>
              Organize, access and manage all your PDF documents.
            </p>
          </div>
        </div>

        {/* Provides document refresh and new PDF upload actions. */}
        <div className="documents-header-actions">

          {/* Reloads the document list from the backend. */}
          <button
            className="documents-refresh-btn"
            onClick={loadDocuments}
            disabled={loading}
            title="Refresh documents"
          >
            <RefreshCw size={17} />
          </button>

          {/* Navigates to the PDF upload page. */}
          <button
            className="upload-new-btn"
            onClick={() => navigate("/upload")}
          >
            <Upload size={18} />
            Upload PDF
          </button>

        </div>
      </div>

      {/* STATISTICS: Displays document count, search results, and total storage usage. */}
      <div className="documents-stats">

        {/* Displays the total number of uploaded documents. */}
        <div className="document-stat-card">
          <div className="document-stat-icon">
            <FileText size={23} />
          </div>

          <div>
            <span>Total Documents</span>
            <h2>{documents.length}</h2>
            <small>PDF files in your library</small>
          </div>
        </div>

        {/* Displays the number of documents matching the current search. */}
        <div className="document-stat-card">
          <div className="document-stat-icon purple">
            <FolderOpen size={23} />
          </div>

          <div>
            <span>Search Results</span>
            <h2>{filteredDocuments.length}</h2>
            <small>Documents matching your search</small>
          </div>
        </div>

        {/* Calculates and displays the combined size of all uploaded documents. */}
        <div className="document-stat-card">
          <div className="document-stat-icon green">
            <File size={23} />
          </div>

          <div>
            <span>Storage Used</span>
            <h2>
              {formatFileSize(
                documents.reduce(
                  (total, pdf) => total + Number(pdf.size || 0),
                  0
                )
              )}
            </h2>
            <small>Total uploaded PDF size</small>
          </div>
        </div>

      </div>

      {/* DOCUMENTS SECTION: Displays the document list and management controls. */}
      <div className="documents-main-section">

        <div className="documents-section-heading">
          <div>
            <h2>All Documents</h2>
            <p>
              Your uploaded files are available here.
            </p>
          </div>

          {/* Displays the total number of uploaded files. */}
          <span className="documents-count-badge">
            {documents.length} Files
          </span>
        </div>

        {/* SEARCH AND FILTER: Provides document searching and sorting options. */}
        <div className="documents-toolbar">

          {/* Searches documents using their names. */}
          <div className="document-search">
            <Search size={19} />

            <input
              type="text"
              placeholder="Search by document name..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

            {/* Displays a button to clear the current search keyword. */}
            {search && (
              <button
                className="document-search-clear"
                onClick={() => setSearch("")}
                title="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Allows the user to select the document sorting order. */}
          <div className="document-sort">
            <ArrowUpDown size={17} />

            <select
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value)}
              aria-label="Sort documents"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="name">Name A-Z</option>
            </select>
          </div>

        </div>

        {/* LOADING STATE: Displays while documents are being retrieved. */}
        {loading ? (
          <div className="documents-state">
            <div className="documents-loader"></div>
            <h3>Loading your documents...</h3>
            <p>Please wait while we fetch your PDF files.</p>
          </div>

        ) : error ? (

          // ERROR STATE: Displays when document loading fails.
          <div className="documents-state error-state">
            <FileText size={42} />
            <h3>Unable to load documents</h3>
            <p>{error}</p>

            {/* Allows the user to retry loading documents. */}
            <button onClick={loadDocuments}>
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>

        ) : filteredDocuments.length === 0 ? (

          // EMPTY STATE: Displays when the library or search results contain no documents.
          <div className="empty-documents">

            <div className="empty-documents-icon">
              <FolderOpen size={42} />
            </div>

            {/* Changes the heading depending on whether the library is empty. */}
            <h2>
              {documents.length === 0
                ? "Your library is empty"
                : "No documents found"}
            </h2>

            {/* Displays guidance based on the current document state. */}
            <p>
              {documents.length === 0
                ? "Upload your first PDF and start highlighting, taking notes and generating AI summaries."
                : "We couldn't find any documents matching your search. Try another keyword."}
            </p>

            {/* Provides an upload action or a clear-search action. */}
            {documents.length === 0 ? (
              <button onClick={() => navigate("/upload")}>
                <Upload size={18} />
                Upload Your First PDF
              </button>
            ) : (
              <button onClick={() => setSearch("")}>
                <X size={17} />
                Clear Search
              </button>
            )}

          </div>

        ) : (

          // DOCUMENT LIST: Displays matching PDF documents using reusable PDF cards.
          <>
            <div className="documents-results-info">
              Showing <strong>{filteredDocuments.length}</strong> of{" "}
              <strong>{documents.length}</strong> documents
            </div>

            {/* Renders a PDFCard component for each filtered document. */}
            <div className="documents-grid">
              {filteredDocuments.map((pdf) => (
                <PDFCard
                  key={pdf.id}
                  pdf={pdf}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          </>

        )}

      </div>

    </div>
  );
}

export default MyDocuments;