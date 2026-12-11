import { FileText, Trash2, Eye } from "lucide-react";
import { useNavigate } from "react-router-dom";

// Displays an individual PDF document with its details and available actions.
function PDFCard({ pdf, onDelete }) {

  // Provides navigation to the PDF viewer page.
  const navigate = useNavigate();

  // Converts the file size from bytes into megabytes for display.
  const formatSize = (bytes) => {

    // Returns a default value if the file size is missing or zero.
    if (!bytes) return "0 MB";

    return (bytes / (1024 * 1024)).toFixed(2) + " MB";

  };

  // Converts the upload date into a readable local date format.
  const formatDate = (date) => {

    // Displays a fallback value if the upload date is unavailable.
    if (!date) return "Unknown";

    return new Date(date).toLocaleDateString();

  };

  return (

    // Main container for an individual PDF card.
    <div className="pdf-card">

      {/* Displays the PDF file icon. */}
      <div className="pdf-card-icon">

        <FileText size={32} />

      </div>

      {/* Displays the PDF name, file size, and upload date. */}
      <div className="pdf-card-info">

        <h3 title={pdf.name}>
          {pdf.name}
        </h3>

        <p>
          {formatSize(pdf.size)}
        </p>

        <small>
          Uploaded: {formatDate(pdf.uploadDate)}
        </small>

      </div>

      {/* Contains the View and Delete actions for the PDF. */}
      <div className="pdf-card-actions">

        {/* Navigates to the viewer page for the selected PDF. */}
        <button
          className="pdf-view-btn"
          onClick={() => navigate(`/viewer/${pdf.id}`)}
          title="View PDF"
        >

          <Eye size={18} />

        </button>

        {/* Calls the parent component's delete handler with the PDF ID. */}
        <button
          className="pdf-delete-btn"
          onClick={() => onDelete(pdf.id)}
          title="Delete PDF"
        >

          <Trash2 size={18} />

        </button>

      </div>

    </div>

  );

}

// Makes the PDFCard component available for use in other components.
export default PDFCard;