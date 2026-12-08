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
  const [documents, setDocuments] = useState([]);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();

  // Load documents from Spring Boot
  const loadDocuments = async () => {
    try {
      setLoading(true);
      setError("");

      const currentUser = JSON.parse(
        localStorage.getItem("currentUser") || "null"
      );

      if (!currentUser || !currentUser.id) {
        setDocuments([]);
        setError("Please login to view your documents.");
        return;
      }

      const response = await fetch(
        `${API_BASE_URL}/documents/user/${currentUser.id}`
      );

      if (!response.ok) {
        throw new Error("Unable to fetch documents.");
      }

      const data = await response.json();

      const formattedDocuments = data.map((doc) => ({
        ...doc,
        id: doc.id,
        name: doc.originalFileName || doc.title || doc.name,
        size: doc.fileSize ?? doc.size ?? 0,
        uploadDate: doc.uploadedAt || doc.uploadDate
      }));

      setDocuments(formattedDocuments);
    } catch (error) {
      console.error("Unable to load documents:", error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, []);

  // Delete document
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this PDF?"
    );

    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `${API_BASE_URL}/documents/${id}`,
        {
          method: "DELETE"
        }
      );

      if (!response.ok) {
        throw new Error("Unable to delete PDF.");
      }

      setDocuments((previousDocuments) =>
        previousDocuments.filter((pdf) => pdf.id !== id)
      );

      alert("PDF deleted successfully!");
    } catch (error) {
      console.error("Delete error:", error);
      alert(error.message);
    }
  };

  // Search and sort documents
  const filteredDocuments = documents
    .filter((pdf) =>
      pdf.name?.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === "oldest") {
        return new Date(a.uploadDate || 0) -
          new Date(b.uploadDate || 0);
      }

      if (sortBy === "name") {
        return (a.name || "").localeCompare(b.name || "");
      }

      return new Date(b.uploadDate || 0) -
        new Date(a.uploadDate || 0);
    });

  // Format file size
  const formatFileSize = (bytes) => {
    if (!bytes) return "0 KB";

    const size = Number(bytes);

    if (size < 1024 * 1024) {
      return `${(size / 1024).toFixed(1)} KB`;
    }

    return `${(size / (1024 * 1024)).toFixed(2)} MB`;
  };

  return (
    <div className="documents-page">

      {/* Page Header */}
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

        <div className="documents-header-actions">
          <button
            className="documents-refresh-btn"
            onClick={loadDocuments}
            disabled={loading}
            title="Refresh documents"
          >
            <RefreshCw size={17} />
          </button>

          <button
            className="upload-new-btn"
            onClick={() => navigate("/upload")}
          >
            <Upload size={18} />
            Upload PDF
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="documents-stats">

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

      {/* Documents Section */}
      <div className="documents-main-section">

        <div className="documents-section-heading">
          <div>
            <h2>All Documents</h2>
            <p>
              Your uploaded files are available here.
            </p>
          </div>

          <span className="documents-count-badge">
            {documents.length} Files
          </span>
        </div>

        {/* Search and Filter */}
        <div className="documents-toolbar">

          <div className="document-search">
            <Search size={19} />

            <input
              type="text"
              placeholder="Search by document name..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />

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

        {/* Loading */}
        {loading ? (
          <div className="documents-state">
            <div className="documents-loader"></div>
            <h3>Loading your documents...</h3>
            <p>Please wait while we fetch your PDF files.</p>
          </div>

        ) : error ? (
          <div className="documents-state error-state">
            <FileText size={42} />
            <h3>Unable to load documents</h3>
            <p>{error}</p>

            <button onClick={loadDocuments}>
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>

        ) : filteredDocuments.length === 0 ? (
          <div className="empty-documents">

            <div className="empty-documents-icon">
              <FolderOpen size={42} />
            </div>

            <h2>
              {documents.length === 0
                ? "Your library is empty"
                : "No documents found"}
            </h2>

            <p>
              {documents.length === 0
                ? "Upload your first PDF and start highlighting, taking notes and generating AI summaries."
                : "We couldn't find any documents matching your search. Try another keyword."}
            </p>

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
          <>
            <div className="documents-results-info">
              Showing <strong>{filteredDocuments.length}</strong> of{" "}
              <strong>{documents.length}</strong> documents
            </div>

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