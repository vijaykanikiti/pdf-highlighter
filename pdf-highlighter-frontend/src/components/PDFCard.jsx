import { FileText, Trash2, Eye } from "lucide-react";
import { useNavigate } from "react-router-dom";

function PDFCard({ pdf, onDelete }) {

  const navigate = useNavigate();

  const formatSize = (bytes) => {

    if (!bytes) return "0 MB";

    return (bytes / (1024 * 1024)).toFixed(2) + " MB";

  };

  const formatDate = (date) => {

    if (!date) return "Unknown";

    return new Date(date).toLocaleDateString();

  };

  return (

    <div className="pdf-card">

      <div className="pdf-card-icon">

        <FileText size={32} />

      </div>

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

      <div className="pdf-card-actions">

        <button
          className="pdf-view-btn"
          onClick={() => navigate(`/viewer/${pdf.id}`)}
          title="View PDF"
        >

          <Eye size={18} />

        </button>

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

export default PDFCard;