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

function UploadPDF() {

  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleFile = async (file) => {

    setMessage("");
    setError("");

    if (!file) return;

    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Please select a valid PDF file.");
      return;
    }

    if (file.size > 20 * 1024 * 1024) {
      setError("File size must be less than 20 MB.");
      return;
    }

    if (file.size === 0) {
      setError("The selected PDF is empty.");
      return;
    }

    const currentUser = JSON.parse(
      localStorage.getItem("currentUser") || "null"
    );

    if (!currentUser || !currentUser.id) {
      setError("Please login before uploading a PDF.");
      return;
    }

    try {

      setUploading(true);

      const formData = new FormData();

      formData.append("file", file);
      formData.append("userId", currentUser.id);

      const response = await fetch(
        `${API_BASE_URL}/documents/upload`,
        {
          method: "POST",
          body: formData
        }
      );

      if (!response.ok) {

        const errorText = await response.text();

        throw new Error(
          errorText || "PDF upload failed."
        );

      }

      const result = await response.json();

      setMessage(
        `${file.name} uploaded successfully! Document ID: ${result.id}`
      );

    } catch (err) {

      console.error("PDF upload error:", err);

      setError(
        err.message === "Failed to fetch"
          ? "Unable to connect to backend. Please check your server."
          : err.message
      );

    } finally {

      setUploading(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

    }

  };

  const handleDrop = (event) => {

    event.preventDefault();
    setDragging(false);

    const file = event.dataTransfer.files[0];

    handleFile(file);

  };

  return (

    <div className="upload-page">

      <div className="upload-heading">

        <div>

          <h1>Upload PDF</h1>

          <p>
            Upload your documents and start highlighting important information.
          </p>

        </div>

        <button
          className="view-documents-btn"
          onClick={() => navigate("/documents")}
        >
          My Documents
        </button>

      </div>

      <div
        className={`upload-box ${dragging ? "dragging" : ""}`}

        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}

        onDragLeave={() => setDragging(false)}

        onDrop={handleDrop}
      >

        <div className="upload-icon">
          <Upload size={42} />
        </div>

        <h2>Drag & Drop Your PDF Here</h2>

        <p>Or select a PDF file from your computer</p>

        <button
          className="choose-file-btn"
          onClick={() => fileInputRef.current.click()}
          disabled={uploading}
        >
          {uploading ? "Uploading..." : "Choose PDF File"}
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf"
          hidden
          onChange={(event) => handleFile(event.target.files[0])}
        />

        <small>
          Supported format: PDF | Maximum size: 20 MB
        </small>

      </div>

      {message && (

        <div className="upload-message success">

          <CheckCircle size={20} />

          {message}

        </div>

      )}

      {error && (

        <div className="upload-message error">

          <AlertCircle size={20} />

          {error}

        </div>

      )}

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

export default UploadPDF;