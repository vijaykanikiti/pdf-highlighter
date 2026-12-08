import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  BrainCircuit,
  FileText,
  Sparkles,
  Search,
  LoaderCircle,
  Lightbulb,
  RefreshCw,
  BookOpen,
  CheckCircle2,
  WandSparkles,
  ArrowRight,
} from "lucide-react";

import { getAllPDFs } from "../utils/pdfStorage";

import {
  extractPDFText,
  detectKeywords,
  detectImportantInformation,
  generateSummary,
} from "../utils/pdfAI";

import "../styles/summary.css";

function Summary() {
  const [documents, setDocuments] = useState([]);
  const [selectedId, setSelectedId] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [summary, setSummary] = useState([]);
  const [keywords, setKeywords] = useState([]);
  const [importantInfo, setImportantInfo] = useState([]);

  const navigate = useNavigate();

  useEffect(() => {
    loadDocuments();
  }, []);

  const loadDocuments = async () => {
    try {
      setError("");
      const data = await getAllPDFs();
      setDocuments(data);
    } catch (err) {
      console.error(err);
      setError("Unable to load documents.");
    }
  };

  const handleGenerate = async () => {
    if (!selectedId) {
      setError("Please select a PDF document.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      setSummary([]);
      setKeywords([]);
      setImportantInfo([]);

      const selectedPDF = documents.find(
        (doc) => doc.id === Number(selectedId)
      );

      if (!selectedPDF) {
        throw new Error("PDF document not found.");
      }

      const text = await extractPDFText(selectedPDF.file);

      if (!text.trim()) {
        throw new Error(
          "No readable text found. This PDF may be scanned."
        );
      }

      const generatedSummary = generateSummary(text);
      const detectedKeywords = detectKeywords(text);
      const detectedImportantInfo =
        detectImportantInformation(text);

      setSummary(generatedSummary);
      setKeywords(detectedKeywords);
      setImportantInfo(detectedImportantInfo);
    } catch (err) {
      console.error("Analysis error:", err);
      setError(err.message || "Unable to analyze this PDF.");
    } finally {
      setLoading(false);
    }
  };

  const selectedDocument = documents.find(
    (doc) => doc.id === Number(selectedId)
  );

  const hasResults =
    summary.length > 0 ||
    keywords.length > 0 ||
    importantInfo.length > 0;

  return (
    <div className="summary-page">

      {/* HEADER */}
      <div className="summary-header">
        <div className="summary-header-content">
          <div className="summary-eyebrow">
            <Sparkles size={15} />
            AI POWERED ANALYSIS
          </div>

          <h1>AI Summary & Analysis</h1>

          <p>
            Turn lengthy PDF documents into clear summaries,
            important insights, and useful keywords.
          </p>
        </div>

        <div className="summary-header-icon">
          <BrainCircuit size={38} />
        </div>
      </div>

      {/* OVERVIEW CARDS */}
      <div className="summary-overview">

        <div className="summary-overview-card">
          <div className="summary-overview-icon purple">
            <FileText size={22} />
          </div>

          <div>
            <span>Available PDFs</span>
            <h3>{documents.length}</h3>
          </div>
        </div>

        <div className="summary-overview-card">
          <div className="summary-overview-icon blue">
            <BookOpen size={22} />
          </div>

          <div>
            <span>Summary Points</span>
            <h3>{summary.length}</h3>
          </div>
        </div>

        <div className="summary-overview-card">
          <div className="summary-overview-icon orange">
            <Lightbulb size={22} />
          </div>

          <div>
            <span>Important Insights</span>
            <h3>{importantInfo.length}</h3>
          </div>
        </div>

        <div className="summary-overview-card">
          <div className="summary-overview-icon green">
            <Search size={22} />
          </div>

          <div>
            <span>Keywords Found</span>
            <h3>{keywords.length}</h3>
          </div>
        </div>

      </div>

      {/* GENERATOR */}
      <div className="summary-generator">

        <div className="summary-generator-heading">
          <div className="summary-generator-icon">
            <WandSparkles size={23} />
          </div>

          <div>
            <h2>Generate PDF Summary</h2>
            <p>
              Select a document and let AI analyze its content.
            </p>
          </div>
        </div>

        <div className="summary-selection">

          <div className="summary-select-wrapper">
            <label htmlFor="summary-document">
              Select PDF Document
            </label>

            <div className="summary-select-box">
              <FileText size={20} />

              <select
                id="summary-document"
                value={selectedId}
                onChange={(event) => {
                  setSelectedId(event.target.value);
                  setError("");
                }}
              >
                <option value="">
                  Choose a document to analyze
                </option>

                {documents.map((document) => (
                  <option
                    key={document.id}
                    value={document.id}
                  >
                    {document.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            className="generate-summary-btn"
            onClick={handleGenerate}
            disabled={loading || documents.length === 0}
          >
            {loading ? (
              <>
                <LoaderCircle
                  className="summary-spinner"
                  size={19}
                />
                Analyzing Document...
              </>
            ) : (
              <>
                <Sparkles size={19} />
                Generate Summary
                <ArrowRight size={17} />
              </>
            )}
          </button>

        </div>

        {selectedDocument && (
          <div className="summary-selected-document">
            <CheckCircle2 size={17} />
            Selected: <strong>{selectedDocument.name}</strong>
          </div>
        )}

        {documents.length === 0 && (
          <div className="summary-empty-message">
            <FileText size={20} />

            <div>
              <strong>No PDF documents found</strong>
              <p>Upload a PDF to start generating summaries.</p>
            </div>

            <button onClick={() => navigate("/upload")}>
              Upload PDF
              <ArrowRight size={16} />
            </button>
          </div>
        )}

        {error && (
          <div className="summary-error">
            <span>!</span>
            {error}
          </div>
        )}

      </div>

      {/* LOADING STATE */}
      {loading && (
        <div className="summary-loading-card">
          <div className="summary-loading-animation">
            <BrainCircuit size={34} />
          </div>

          <h3>Analyzing your document...</h3>

          <p>
            Extracting text, identifying important information,
            and preparing your summary.
          </p>

          <div className="summary-loading-bar">
            <span />
          </div>
        </div>
      )}

      {/* RESULTS */}
      {!loading && hasResults && (
        <div className="summary-results">

          <div className="summary-results-header">
            <div>
              <div className="summary-results-label">
                <CheckCircle2 size={16} />
                ANALYSIS COMPLETED
              </div>

              <h2>Analysis Results</h2>

              <p>
                Here are the key findings from your selected document.
              </p>
            </div>

            <button
              className="summary-refresh-btn"
              onClick={handleGenerate}
              disabled={!selectedId}
            >
              <RefreshCw size={17} />
              Regenerate
            </button>
          </div>

          {/* DOCUMENT SUMMARY */}
          {summary.length > 0 && (
            <div className="summary-section">

              <div className="summary-section-heading">
                <div className="summary-section-icon purple">
                  <BrainCircuit size={21} />
                </div>

                <div>
                  <h2>Document Summary</h2>
                  <p>
                    A simplified overview of your PDF content.
                  </p>
                </div>

                <span className="summary-count">
                  {summary.length} Points
                </span>
              </div>

              <div className="summary-content">
                {summary.map((sentence, index) => (
                  <div
                    className="summary-point"
                    key={index}
                  >
                    <span className="summary-point-number">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <p>{sentence}</p>
                  </div>
                ))}
              </div>

            </div>
          )}

          {/* IMPORTANT INFORMATION */}
          {importantInfo.length > 0 && (
            <div className="summary-section">

              <div className="summary-section-heading">
                <div className="summary-section-icon orange">
                  <Lightbulb size={21} />
                </div>

                <div>
                  <h2>Important Information</h2>
                  <p>
                    Key points identified from your document.
                  </p>
                </div>

                <span className="summary-count">
                  {importantInfo.length} Insights
                </span>
              </div>

              <div className="important-info-list">
                {importantInfo.map((item, index) => (
                  <div
                    className="important-info-card"
                    key={index}
                  >
                    <div className="important-info-number">
                      {index + 1}
                    </div>

                    <p>{item.sentence}</p>
                  </div>
                ))}
              </div>

            </div>
          )}

          {/* KEYWORDS */}
          {keywords.length > 0 && (
            <div className="summary-section">

              <div className="summary-section-heading">
                <div className="summary-section-icon blue">
                  <Search size={21} />
                </div>

                <div>
                  <h2>Important Keywords</h2>
                  <p>
                    Frequently occurring keywords in your PDF.
                  </p>
                </div>

                <span className="summary-count">
                  {keywords.length} Keywords
                </span>
              </div>

              <div className="keyword-list">
                {keywords.map((item, index) => (
                  <div
                    className="keyword-card"
                    key={index}
                  >
                    <div className="keyword-card-top">
                      <strong>{item.word}</strong>
                      <Sparkles size={15} />
                    </div>

                    <small>
                      Found <b>{item.count}</b> times
                    </small>
                  </div>
                ))}
              </div>

            </div>
          )}

        </div>
      )}

      {/* INITIAL EMPTY STATE */}
      {!loading && !hasResults && (
        <div className="summary-placeholder">
          <div className="summary-placeholder-icon">
            <BrainCircuit size={36} />
          </div>

          <h3>Your AI analysis will appear here</h3>

          <p>
            Choose a PDF document above and click Generate Summary
            to discover its key points and important information.
          </p>

          <div className="summary-placeholder-features">
            <span>
              <CheckCircle2 size={16} />
              Document Summary
            </span>

            <span>
              <CheckCircle2 size={16} />
              Important Insights
            </span>

            <span>
              <CheckCircle2 size={16} />
              Keyword Detection
            </span>
          </div>
        </div>
      )}

    </div>
  );
}

export default Summary;