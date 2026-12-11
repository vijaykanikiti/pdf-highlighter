import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Upload,
  FileText,
  CheckCircle,
  AlertCircle
} from "lucide-react";

import API_BASE_URL from "../utils/api";
import "../styles/upload.css";

// Component for uploading PDF documents to the backend.
function UploadPDF() {

  // Reference to the hidden file input element.
  const fileInputRef = useRef(null);

  // Provides navigation to other application pages.
  const navigate = useNavigate();

  // Tracks whether a file is currently being dragged over the upload area.
  const [dragging, setDragging] = useState(false);

  // Tracks the PDF upload process.
  const [uploading, setUploading] = useState(false);

  // Stores the success message displayed after uploading a PDF.
  const [message, setMessage] = useState("");

  // Stores validation errors and backend upload errors.
  const [error, setError] = useState("");

  // Validates the selected PDF and uploads it to the backend.
  const handleFile = async (file) => {

    // Clear previous success and error messages.
    setMessage("");
    setError("");

    // Stop processing if no file was selected.
    if (!file) return;

    // Check whether the selected file is a PDF.
    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Please select a valid PDF file.");
      return;
    }

    // Restrict PDF uploads to a maximum size of 20 MB.
    if (file.size > 20 * 1024 * 1024) {
      setError("File size must be less than 20 MB.");
      return;
    }

    // Prevent uploading an empty PDF file.
    if (file.size === 0) {
      setError("The selected PDF is empty.");
      return;
    }

    // Retrieve the currently logged-in user's information from localStorage.
    const currentUser = JSON.parse(
      localStorage.getItem("currentUser") || "null"
    );

    // Ensure that a valid user session exists before uploading.
    if (!currentUser || !currentUser.id) {
      setError("Please login before uploading a PDF.");
      return;
    }

    try {

      // Enable the uploading state to prevent repeated submissions.
      setUploading(true);

      // Create FormData to send the PDF file and user ID to the backend.
      const formData = new FormData();

      formData.append("file", file);
      formData.append("userId", currentUser.id);

      // Send the PDF upload request to the Spring Boot backend.
      const response = await fetch(
        `${API_BASE_URL}/documents/upload`,
        {
          method: "POST",
          body: formData
        }
      );

      // Handle unsuccessful responses returned by the backend.
      if (!response.ok) {

        const errorText = await response.text();

        throw new Error(
          errorText || "PDF upload failed."
        );

      }

      // Read the successful response containing the uploaded document details.
      const result = await response.json();

      // Display the upload confirmation and generated document ID.
      setMessage(
        `${file.name} uploaded successfully! Document ID: ${result.id}`
      );

    } catch (err) {

      // Log upload errors for debugging purposes.
      console.error("PDF upload error:", err);

      // Display a user-friendly message for connection or upload errors.
      setError(
        err.message === "Failed to fetch"
          ? "Unable to connect to backend. Please check your server."
          : err.message
      );

    } finally {

      // Stop the loading state whether the upload succeeds or fails.
      setUploading(false);

      // Clear the file input so the same file can be selected again.
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

    }

  };

  // Handles files dropped into the upload area.
  const handleDrop = (event) => {

    // Prevent the browser from opening the dropped file.
    event.preventDefault();

    // Reset the dragging state after the file is dropped.
    setDragging(false);

    // Retrieve the first file from the dropped files list.
    const file = event.dataTransfer.files[0];

    // Pass the dropped file to the validation and upload function.
    handleFile(file);

  };

  return (

    // Main container for the PDF upload page.
    <div className="upload-page">

      {/* Page heading and navigation to the documents page. */}
      <div className="upload-heading">

        <div>

          <h1>Upload PDF</h1>

          <p>
            Upload your documents and start highlighting important information.
          </p>

        </div>

        {/* Navigates to the user's uploaded documents. */}
        <button
          className="view-documents-btn"
          onClick={() => navigate("/documents")}
        >
          My Documents
        </button>

      </div>

      {/* Upload area supporting drag-and-drop file selection. */}
      <div
        className={`upload-box ${dragging ? "dragging" : ""}`}

        // Prevent the browser's default behavior and activate drag styling.
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}

        // Remove drag styling when the file leaves the upload area.
        onDragLeave={() => setDragging(false)}

        // Process the PDF when it is dropped into the upload area.
        onDrop={handleDrop}
      >

        {/* Displays the upload icon. */}
        <div className="upload-icon">
          <Upload size={42} />
        </div>

        <h2>Drag & Drop Your PDF Here</h2>

        <p>Or select a PDF file from your computer</p>

        {/* Opens the file selection dialog. */}
        <button
          className="choose-file-btn"
          onClick={() => fileInputRef.current.click()}
          disabled={uploading}
        >
          {uploading ? "Uploading..." : "Choose PDF File"}
        </button>

        {/* Hidden file input used to select a PDF from the computer. */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf"
          hidden
          onChange={(event) => handleFile(event.target.files[0])}
        />

        {/* Displays the supported file format and maximum upload size. */}
        <small>
          Supported format: PDF | Maximum size: 20 MB
        </small>

      </div>

      {/* Displays a success message after a successful PDF upload. */}
      {message && (

        <div className="upload-message success">

          <CheckCircle size={20} />

          {message}

        </div>

      )}

      {/* Displays validation or backend errors when an upload fails. */}
      {error && (

        <div className="upload-message error">

          <AlertCircle size={20} />

          {error}

        </div>

      )}

      {/* Provides information about what happens after uploading a PDF. */}
      <div className="upload-info">

        <FileText size={24} />

        <div>

          <h3>What happens after uploading?</h3>

          <p>
            Your PDF is uploaded to the backend and its details
            are stored in MySQL. You can access it from My Documents
            and use highlighting, notes and summary features.
          </p>

        </div>

      </div>

    </div>

  );

}

// Makes the UploadPDF component available for use in other files.
export default UploadPDF;