import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import { Document, Page, pdfjs } from "react-pdf";

import {
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  Search,
  ArrowLeft,
  FileText,
  LoaderCircle,
  Highlighter,
  Trash2,
  Save,
  StickyNote,
  BookOpen,
  Maximize2,
  RotateCcw,
  Palette,
  X,
  CheckCircle2,
  FileCheck,
} from "lucide-react";

import {
  getNotesByDocument,
  createNote,
  deleteNote,
} from "../utils/noteApi";

import {
  getHighlights,
  createHighlight,
  deleteHighlight,
} from "../utils/highlightApi";

import API_BASE_URL from "../utils/api";

import "../styles/pdf-viewer.css";
import "../styles/notes.css";

import "react-pdf/dist/Page/TextLayer.css";
import "react-pdf/dist/Page/AnnotationLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

const highlightColors = [
  { name: "Yellow", value: "rgba(255, 230, 0, 0.45)" },
  { name: "Green", value: "rgba(0, 200, 100, 0.35)" },
  { name: "Blue", value: "rgba(0, 130, 255, 0.30)" },
  { name: "Pink", value: "rgba(255, 80, 150, 0.30)" },
];

// ==========================================
// DUPLICATE HIGHLIGHT CHECK
// ==========================================

const isSameHighlight = (first, second) => {
  if (
    Number(first.pageNumber) !== Number(second.pageNumber) ||
    first.text?.trim() !== second.text?.trim()
  ) {
    return false;
  }

  const firstRects = first.rects || [];
  const secondRects = second.rects || [];

  if (
    firstRects.length === 0 ||
    secondRects.length === 0 ||
    firstRects.length !== secondRects.length
  ) {
    return false;
  }

  const tolerance = 0.002;

  return firstRects.every((rect, index) => {
    const other = secondRects[index];

    if (!other) return false;

    return (
      Math.abs(Number(rect.x) - Number(other.x)) < tolerance &&
      Math.abs(Number(rect.y) - Number(other.y)) < tolerance &&
      Math.abs(Number(rect.width) - Number(other.width)) < tolerance &&
      Math.abs(Number(rect.height) - Number(other.height)) < tolerance
    );
  });
};

function PDFViewer() {
  const { id } = useParams();
  const navigate = useNavigate();

  const pageWrapperRef = useRef(null);
  const pdfDocumentRef = useRef(null);

  const [pdf, setPdf] = useState(null);
  const [pdfUrl, setPdfUrl] = useState(null);

  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // HIGHLIGHTS

  const [highlights, setHighlights] = useState([]);

  const [savingHighlight, setSavingHighlight] = useState(false);
  const [savingSearchHighlights, setSavingSearchHighlights] =
    useState(false);

  // AUTOMATIC SEARCH

  const [searchText, setSearchText] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [currentMatchIndex, setCurrentMatchIndex] = useState(0);
  const [searchError, setSearchError] = useState("");

  // MANUAL HIGHLIGHTING

  const [selectedText, setSelectedText] = useState("");
  const [selectedRects, setSelectedRects] = useState([]);

  const [selectedColor, setSelectedColor] = useState(
    highlightColors[0].value
  );

  // NOTES

  const [notes, setNotes] = useState([]);
  const [showNoteForm, setShowNoteForm] = useState(false);
  const [noteText, setNoteText] = useState("");

  const [savingNote, setSavingNote] = useState(false);

  // ==========================================
  // LOAD PDF
  // ==========================================

  useEffect(() => {
    let objectUrl = null;
    let cancelled = false;

    const loadPDF = async () => {
      try {
        setLoading(true);
        setError("");

        pdfDocumentRef.current = null;

        setPdf(null);
        setPdfUrl(null);

        setNumPages(0);
        setPageNumber(1);

        setSearchResults([]);
        setSearchError("");
        setSearchText("");

        const response = await fetch(
          `${API_BASE_URL}/documents/${id}/view`
        );

        if (!response.ok) {
          throw new Error("Unable to fetch PDF from backend.");
        }

        const blob = await response.blob();

        if (blob.size === 0) {
          throw new Error("The PDF file is empty.");
        }

        if (cancelled) return;

        let documentName = "PDF Document";

        try {
          const detailsResponse = await fetch(
            `${API_BASE_URL}/documents/${id}`
          );

          if (detailsResponse.ok) {
            const documentData = await detailsResponse.json();

            documentName =
              documentData.originalFileName ||
              documentData.title ||
              documentData.name ||
              documentName;
          }
        } catch (err) {
          console.error("PDF details error:", err);
        }

        if (cancelled) return;

        setPdf({
          id: Number(id),
          name: documentName,
        });

        objectUrl = URL.createObjectURL(blob);

        setPdfUrl(objectUrl);
      } catch (err) {
        console.error("PDF loading error:", err);

        if (!cancelled) {
          setError("Unable to load PDF. Please try again.");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadPDF();

    return () => {
      cancelled = true;

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [id]);

  // ==========================================
  // LOAD HIGHLIGHTS
  // ==========================================

  const loadHighlights = async () => {
    try {
      const data = await getHighlights(id);

      const formattedHighlights = (data || []).map((item) => ({
        ...item,
        text: item.selectedText || item.text || "",
        rects: item.rects || [],
      }));

      setHighlights(formattedHighlights);
    } catch (err) {
      console.error("Highlight loading error:", err);
    }
  };

  useEffect(() => {
    loadHighlights();
  }, [id]);

  // ==========================================
  // LOAD NOTES
  // ==========================================

  const loadNotes = async () => {
    try {
      const data = await getNotesByDocument(id);

      setNotes(data || []);
    } catch (err) {
      console.error("Notes loading error:", err);
    }
  };

  useEffect(() => {
    loadNotes();
  }, [id]);

  // ==========================================
  // SEARCH HELPER
  // ==========================================

  const getTextRect = (
    item,
    startIndex,
    endIndex,
    viewport,
    context,
    styles
  ) => {
    const tx = pdfjs.Util.transform(
      viewport.transform,
      item.transform
    );

    const fontHeight = Math.hypot(tx[2], tx[3]);

    const fontFamily =
      styles[item.fontName]?.fontFamily || "sans-serif";

    context.font = `${fontHeight}px "${fontFamily}"`;

    const fullText = item.str;

    const fullWidth = context.measureText(fullText).width;

    if (!fullWidth) return null;

    const beforeWidth = context.measureText(
      fullText.substring(0, startIndex)
    ).width;

    const matchedWidth = context.measureText(
      fullText.substring(startIndex, endIndex)
    ).width;

    const actualWidth = item.width * viewport.scale;

    const ratio = actualWidth / fullWidth;

    return {
      x: (tx[4] + beforeWidth * ratio) / viewport.width,
      y: (tx[5] - fontHeight) / viewport.height,
      width: (matchedWidth * ratio) / viewport.width,
      height: fontHeight / viewport.height,
    };
  };

  // ==========================================
  // SEARCH ENTIRE PDF
  // ==========================================

  const handleSearchPDF = async () => {
    if (!searchText.trim()) {
      setSearchError("Please enter text to search.");
      setSearchResults([]);
      return;
    }

    const pdfDocument = pdfDocumentRef.current;

    if (!pdfDocument) {
      setSearchError("PDF is not loaded yet.");
      return;
    }

    try {
      setSearching(true);
      setSearchError("");

      setSearchResults([]);
      setCurrentMatchIndex(0);

      const searchTerm = searchText
        .trim()
        .toLowerCase()
        .replace(/\s+/g, " ");

      const results = [];

      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");

      for (
        let pageIndex = 1;
        pageIndex <= pdfDocument.numPages;
        pageIndex++
      ) {
        const page = await pdfDocument.getPage(pageIndex);

        const viewport = page.getViewport({
          scale: 1,
        });

        const textContent = await page.getTextContent();

        const textItems = textContent.items.filter(
          (item) =>
            typeof item.str === "string" &&
            item.str.length > 0
        );

        let pageText = "";

        const itemPositions = [];

        textItems.forEach((item, index) => {
          if (index > 0) {
            pageText += " ";
          }

          const start = pageText.length;

          pageText += item.str;

          itemPositions.push({
            item,
            start,
            end: pageText.length,
          });
        });

        const normalizedPageText = pageText.toLowerCase();

        let startIndex = 0;

        while (true) {
          const matchIndex = normalizedPageText.indexOf(
            searchTerm,
            startIndex
          );

          if (matchIndex === -1) break;

          const matchEnd = matchIndex + searchTerm.length;

          const rects = [];

          itemPositions.forEach((position) => {
            const overlapStart = Math.max(
              matchIndex,
              position.start
            );

            const overlapEnd = Math.min(
              matchEnd,
              position.end
            );

            if (overlapStart >= overlapEnd) return;

            const localStart = overlapStart - position.start;
            const localEnd = overlapEnd - position.start;

            const rect = getTextRect(
              position.item,
              localStart,
              localEnd,
              viewport,
              context,
              textContent.styles
            );

            if (rect) {
              rects.push(rect);
            }
          });

          if (rects.length > 0) {
            results.push({
              id: `${pageIndex}-${matchIndex}-${results.length}`,
              pageNumber: pageIndex,
              text: searchText.trim(),
              rects,
            });
          }

          startIndex = matchIndex + 1;
        }
      }

      setSearchResults(results);

      if (results.length === 0) {
        setSearchError("No matching text found in this PDF.");
      } else {
        setCurrentMatchIndex(0);
        setPageNumber(results[0].pageNumber);
      }
    } catch (err) {
      console.error("PDF search error:", err);

      setSearchError(
        "Unable to search this PDF. Check the browser console."
      );
    } finally {
      setSearching(false);
    }
  };

  // ==========================================
  // SAVE ALL SEARCH RESULTS AS HIGHLIGHTS
  // WITH DUPLICATE PREVENTION
  // ==========================================

  const handleSaveSearchHighlights = async () => {
    if (searchResults.length === 0) {
      alert("No search results available.");
      return;
    }

    try {
      setSavingSearchHighlights(true);

      let savedCount = 0;
      let skippedCount = 0;

      // Copy existing highlights
      const existingHighlights = [...highlights];

      for (const result of searchResults) {
        const newHighlight = {
          pageNumber: result.pageNumber,
          text: result.text,
          rects: result.rects,
        };

        // Check whether the same highlight already exists
        const alreadyExists = existingHighlights.some(
          (highlight) =>
            isSameHighlight(highlight, newHighlight)
        );

        if (alreadyExists) {
          skippedCount++;
          continue;
        }

        // Save only new highlights
        await createHighlight({
          documentId: Number(id),
          pageNumber: result.pageNumber,
          text: result.text,
          color: selectedColor,
          rects: result.rects,
        });

        // Add to local copy to prevent duplicates
        // within the same saving operation
        existingHighlights.push(newHighlight);

        savedCount++;
      }

      await loadHighlights();

      alert(
        `Completed!\n\nNew highlights saved: ${savedCount}\nDuplicates skipped: ${skippedCount}`
      );
    } catch (err) {
      console.error(
        "Unable to save search highlights:",
        err
      );

      alert(
        err.message ||
          "Some highlights could not be saved. Please check the console."
      );
    } finally {
      setSavingSearchHighlights(false);
    }
  };

  // ==========================================
  // NEXT MATCH
  // ==========================================

  const handleNextMatch = () => {
    if (searchResults.length === 0) return;

    const nextIndex =
      (currentMatchIndex + 1) % searchResults.length;

    setCurrentMatchIndex(nextIndex);

    setPageNumber(searchResults[nextIndex].pageNumber);
  };

  // ==========================================
  // PREVIOUS MATCH
  // ==========================================

  const handlePreviousMatch = () => {
    if (searchResults.length === 0) return;

    const previousIndex =
      (currentMatchIndex - 1 + searchResults.length) %
      searchResults.length;

    setCurrentMatchIndex(previousIndex);

    setPageNumber(searchResults[previousIndex].pageNumber);
  };

  // ==========================================
  // PDF LOAD SUCCESS
  // ==========================================

  const onDocumentLoadSuccess = (pdfDocument) => {
    pdfDocumentRef.current = pdfDocument;

    const totalPages = pdfDocument.numPages;

    setNumPages(totalPages);

    const targetPage = Number(
      sessionStorage.getItem("targetPDFPage")
    );

    if (
      Number.isInteger(targetPage) &&
      targetPage >= 1 &&
      targetPage <= totalPages
    ) {
      setPageNumber(targetPage);

      sessionStorage.removeItem("targetPDFPage");
    } else {
      setPageNumber(1);
    }
  };

  // ==========================================
  // CLEAR SELECTION
  // ==========================================

  const clearSelection = () => {
    window.getSelection()?.removeAllRanges();

    setSelectedText("");
    setSelectedRects([]);

    setShowNoteForm(false);
    setNoteText("");
  };

  // ==========================================
  // PAGE NAVIGATION
  // ==========================================

  const previousPage = () => {
    setPageNumber((prev) => Math.max(prev - 1, 1));

    clearSelection();
  };

  const nextPage = () => {
    setPageNumber((prev) => Math.min(prev + 1, numPages));

    clearSelection();
  };

  // ==========================================
  // ZOOM
  // ==========================================

  const zoomIn = () => {
    setScale((prev) => Math.min(prev + 0.2, 2));
  };

  const zoomOut = () => {
    setScale((prev) => Math.max(prev - 0.2, 0.6));
  };

  const resetZoom = () => {
    setScale(1);
  };

  // ==========================================
  // TEXT SELECTION
  // ==========================================

  const handleTextSelection = () => {
    const selection = window.getSelection();

    if (!selection || selection.isCollapsed) return;

    const text = selection.toString().trim();

    if (!text || !pageWrapperRef.current) return;

    const pageRect =
      pageWrapperRef.current.getBoundingClientRect();

    const range = selection.getRangeAt(0);

    const rects = Array.from(range.getClientRects())
      .filter(
        (rect) =>
          rect.width > 0 &&
          rect.height > 0 &&
          rect.left >= pageRect.left &&
          rect.right <= pageRect.right
      )
      .map((rect) => ({
        x: (rect.left - pageRect.left) / pageRect.width,
        y: (rect.top - pageRect.top) / pageRect.height,
        width: rect.width / pageRect.width,
        height: rect.height / pageRect.height,
      }));

    if (rects.length === 0) return;

    setSelectedText(text);
    setSelectedRects(rects);

    setShowNoteForm(false);
    setNoteText("");
  };

  // ==========================================
  // SAVE MANUAL HIGHLIGHT
  // ==========================================

  const handleSaveHighlight = async () => {
    if (!selectedText || selectedRects.length === 0) {
      alert("Please select some PDF text first.");
      return;
    }

    try {
      setSavingHighlight(true);

      await createHighlight({
        documentId: Number(id),
        pageNumber,
        text: selectedText,
        color: selectedColor,
        rects: selectedRects,
      });

      clearSelection();

      await loadHighlights();

      alert("Text highlighted successfully!");
    } catch (err) {
      console.error("Highlight saving error:", err);

      alert(err.message || "Unable to save highlight.");
    } finally {
      setSavingHighlight(false);
    }
  };

  // ==========================================
  // DELETE HIGHLIGHT
  // ==========================================

  const handleDeleteHighlight = async (highlightId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this highlight?"
    );

    if (!confirmDelete) return;

    try {
      await deleteHighlight(highlightId);

      await loadHighlights();
    } catch (err) {
      console.error(err);

      alert("Unable to delete highlight.");
    }
  };

  // ==========================================
  // SAVE NOTE
  // ==========================================

  const handleSaveNote = async () => {
    if (!selectedText) {
      alert("Please select some PDF text first.");
      return;
    }

    if (!noteText.trim()) {
      alert("Please enter your note.");
      return;
    }

    try {
      setSavingNote(true);

      await createNote({
        documentId: Number(id),
        pageNumber,
        selectedText,
        content: noteText.trim(),
      });

      setNoteText("");
      setShowNoteForm(false);

      clearSelection();

      await loadNotes();

      alert("Note saved successfully!");
    } catch (err) {
      console.error("Note saving error:", err);

      alert("Unable to save note.");
    } finally {
      setSavingNote(false);
    }
  };

  // ==========================================
  // DELETE NOTE
  // ==========================================

  const handleDeleteNote = async (noteId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this note?"
    );

    if (!confirmDelete) return;

    try {
      await deleteNote(noteId);

      await loadNotes();
    } catch (err) {
      console.error(err);

      alert("Unable to delete note.");
    }
  };

  // ==========================================
  // LOADING SCREEN
  // ==========================================

  if (loading) {
    return (
      <div className="pdf-loading">
        <div className="pdf-loading-icon">
          <LoaderCircle size={38} />
        </div>

        <h3>Preparing your document</h3>

        <p>Please wait while we load your PDF...</p>
      </div>
    );
  }

  // ==========================================
  // ERROR SCREEN
  // ==========================================

  if (error) {
    return (
      <div className="pdf-error">
        <div className="pdf-error-icon">
          <FileText size={42} />
        </div>

        <h2>Unable to open PDF</h2>

        <p>{error}</p>

        <button onClick={() => navigate("/documents")}>
          <ArrowLeft size={17} />
          Back to My Documents
        </button>
      </div>
    );
  }

  const currentHighlights = highlights.filter(
    (item) => Number(item.pageNumber) === pageNumber
  );

  const currentSearchResults = searchResults
    .map((result, index) => ({
      ...result,
      globalIndex: index,
    }))
    .filter(
      (result) => result.pageNumber === pageNumber
    );

  // ==========================================
  // MAIN VIEWER
  // ==========================================

  return (
    <div className="pdf-viewer-page">

      {/* HEADER */}

      <header className="pdf-viewer-header">
        <button
          className="back-documents-btn"
          onClick={() => navigate("/documents")}
        >
          <ArrowLeft size={18} />
          <span>My Documents</span>
        </button>

        <div className="pdf-document-title">
          <div className="pdf-title-icon">
            <FileText size={23} />
          </div>

          <div className="pdf-title-details">
            <span className="pdf-title-label">
              READING DOCUMENT
            </span>

            <h2 title={pdf?.name}>
              {pdf?.name}
            </h2>
          </div>
        </div>

        <div className="pdf-header-status">
          <span className="pdf-status-dot"></span>
          Document Ready
        </div>
      </header>

      {/* TOOLBAR */}

      <section className="pdf-toolbar">
        <div className="pdf-toolbar-group">
          <div className="toolbar-group-label">
            <BookOpen size={15} />
            Page Navigation
          </div>

          <div className="page-controls">
            <button
              onClick={previousPage}
              disabled={pageNumber <= 1}
            >
              <ChevronLeft size={20} />
            </button>

            <div className="page-number-display">
              <strong>{pageNumber}</strong>
              <span>/ {numPages}</span>
            </div>

            <button
              onClick={nextPage}
              disabled={pageNumber >= numPages}
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        <div className="toolbar-divider"></div>

        <div className="pdf-toolbar-group">
          <div className="toolbar-group-label">
            <Maximize2 size={15} />
            Zoom Controls
          </div>

          <div className="zoom-controls">
            <button
              onClick={zoomOut}
              disabled={scale <= 0.6}
            >
              <ZoomOut size={18} />
            </button>

            <button
              className="zoom-percentage"
              onClick={resetZoom}
            >
              {Math.round(scale * 100)}%
            </button>

            <button
              onClick={zoomIn}
              disabled={scale >= 2}
            >
              <ZoomIn size={18} />
            </button>

            <button
              className="reset-zoom-btn"
              onClick={resetZoom}
            >
              <RotateCcw size={16} />
            </button>
          </div>
        </div>

        <div className="pdf-toolbar-info">
          <FileCheck size={17} />
          {numPages} Pages
        </div>
      </section>

      {/* SEARCH & AUTO HIGHLIGHT */}

      <section className="auto-search-section">
        <div className="auto-search-heading">
          <div className="auto-search-icon">
            <Search size={22} />
          </div>

          <div>
            <h3>Search & Auto Highlight</h3>

            <p>
              Enter any word or sentence to find it throughout your PDF.
            </p>
          </div>
        </div>

        <div className="auto-search-input-area">
          <input
            type="text"
            placeholder="Enter a word or sentence..."
            value={searchText}
            onChange={(event) => {
              setSearchText(event.target.value);
              setSearchError("");
              setSearchResults([]);
              setCurrentMatchIndex(0);
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                handleSearchPDF();
              }
            }}
          />

          <button
            onClick={handleSearchPDF}
            disabled={searching}
          >
            {searching ? (
              <LoaderCircle
                size={18}
                className="button-spinner"
              />
            ) : (
              <Highlighter size={18} />
            )}

            {searching ? "Searching..." : "Search"}
          </button>
        </div>

        {searchError && (
          <p className="auto-search-error">
            {searchError}
          </p>
        )}

        {searchResults.length > 0 && (
          <div className="auto-search-results">
            <div className="search-results-info">
              <CheckCircle2 size={19} />

              <span>
                Found <strong>{searchResults.length}</strong> matches
                across{" "}

                <strong>
                  {
                    new Set(
                      searchResults.map(
                        (item) => item.pageNumber
                      )
                    ).size
                  }
                </strong>{" "}

                pages.
              </span>
            </div>

            <div className="search-navigation">
              <button onClick={handlePreviousMatch}>
                <ChevronLeft size={17} />
                Previous Match
              </button>

              <span>
                Match {currentMatchIndex + 1} of{" "}
                {searchResults.length}
              </span>

              <button onClick={handleNextMatch}>
                Next Match
                <ChevronRight size={17} />
              </button>
            </div>

            {/* SAVE ALL SEARCH RESULTS */}

            <button
              className="save-search-highlights-btn"
              onClick={handleSaveSearchHighlights}
              disabled={savingSearchHighlights}
            >
              {savingSearchHighlights ? (
                <LoaderCircle
                  size={18}
                  className="button-spinner"
                />
              ) : (
                <Save size={18} />
              )}

              {savingSearchHighlights
                ? "Saving Highlights..."
                : "Save All Matches as Highlights"}
            </button>
          </div>
        )}
      </section>

      {/* MANUAL HIGHLIGHT CONTROLS */}

      <section className="highlight-controls">
        <div className="highlight-tool-info">
          <div className="highlight-tool-icon">
            <Highlighter size={21} />
          </div>

          <div>
            <h3>Text Highlighter</h3>

            <p>
              Select text in the PDF to highlight or add notes.
            </p>
          </div>
        </div>

        <div className="highlight-colors-area">
          <span className="color-label">
            <Palette size={15} />
            Color
          </span>

          <div className="highlight-colors">
            {highlightColors.map((color) => (
              <button
                key={color.name}
                title={color.name}
                aria-label={`${color.name} highlight`}
                className={`highlight-color ${
                  selectedColor === color.value ? "active" : ""
                }`}
                style={{ background: color.value }}
                onClick={() => setSelectedColor(color.value)}
              />
            ))}
          </div>
        </div>

        <div className="highlight-action-buttons">
          <button
            className="save-highlight-btn"
            disabled={!selectedText || savingHighlight}
            onClick={handleSaveHighlight}
          >
            {savingHighlight ? (
              <LoaderCircle
                size={17}
                className="button-spinner"
              />
            ) : (
              <Save size={17} />
            )}

            {savingHighlight ? "Saving..." : "Save Highlight"}
          </button>

          <button
            className="add-note-btn"
            disabled={!selectedText}
            onClick={() => setShowNoteForm(true)}
          >
            <StickyNote size={17} />
            Add Note
          </button>
        </div>
      </section>

      {/* SELECTED TEXT */}

      {selectedText && (
        <section className="selected-text-preview">
          <div className="selected-text-icon">
            <CheckCircle2 size={20} />
          </div>

          <div className="selected-text-content">
            <strong>Text Selected Successfully</strong>
            <p>{selectedText}</p>
          </div>

          <button
            className="clear-selection-btn"
            onClick={clearSelection}
          >
            <X size={19} />
          </button>
        </section>
      )}

      {/* NOTE FORM */}

      {showNoteForm && (
        <section className="note-form">
          <div className="note-form-heading">
            <div>
              <StickyNote size={21} />
              <h3>Add Your Note</h3>
            </div>

            <button
              className="close-note-form"
              onClick={() => {
                setShowNoteForm(false);
                setNoteText("");
              }}
            >
              <X size={19} />
            </button>
          </div>

          <div className="note-selected-text">
            <strong>Selected PDF Text</strong>
            <p>{selectedText}</p>
          </div>

          <textarea
            placeholder="Write your personal note here..."
            value={noteText}
            onChange={(event) => setNoteText(event.target.value)}
            rows="4"
          />

          <div className="note-form-actions">
            <button
              className="cancel-note-btn"
              onClick={() => {
                setShowNoteForm(false);
                setNoteText("");
              }}
            >
              Cancel
            </button>

            <button
              className="save-note-btn"
              onClick={handleSaveNote}
              disabled={savingNote || !noteText.trim()}
            >
              {savingNote ? (
                <LoaderCircle
                  size={17}
                  className="button-spinner"
                />
              ) : (
                <Save size={17} />
              )}

              {savingNote ? "Saving..." : "Save Note"}
            </button>
          </div>
        </section>
      )}

      {/* PDF DOCUMENT */}

      <section className="pdf-reader-section">
        <div className="pdf-reader-heading">
          <div>
            <BookOpen size={19} />
            <h3>Document Preview</h3>
          </div>

          <span>
            Page {pageNumber} of {numPages}
          </span>
        </div>

        <div className="pdf-document-container">
          {pdfUrl && (
            <Document
              file={pdfUrl}
              onLoadSuccess={onDocumentLoadSuccess}
              onLoadError={(err) => {
                console.error("PDF rendering error:", err);
                setError("Unable to display this PDF.");
              }}
              loading={
                <p className="pdf-loading-text">
                  Loading PDF pages...
                </p>
              }
            >
              <div
                className="pdf-page-wrapper"
                ref={pageWrapperRef}
                onMouseUp={handleTextSelection}
              >
                <Page
                  pageNumber={pageNumber}
                  scale={scale}
                  renderTextLayer={true}
                  renderAnnotationLayer={true}
                />

                {/* AUTOMATIC SEARCH HIGHLIGHTS */}

                {currentSearchResults.map((result) =>
                  result.rects.map((rect, index) => (
                    <div
                      key={`search-${result.id}-${index}`}
                      className={`auto-search-highlight-overlay ${
                        result.globalIndex === currentMatchIndex
                          ? "active-search-highlight"
                          : ""
                      }`}
                      style={{
                        left: `${rect.x * 100}%`,
                        top: `${rect.y * 100}%`,
                        width: `${rect.width * 100}%`,
                        height: `${rect.height * 100}%`,
                      }}
                    />
                  ))
                )}

                {/* SAVED HIGHLIGHTS */}

                {currentHighlights.map((highlight) =>
                  (highlight.rects || []).map((rect, index) => (
                    <div
                      key={`${highlight.id}-${index}`}
                      className="saved-highlight-overlay"
                      style={{
                        left: `${rect.x * 100}%`,
                        top: `${rect.y * 100}%`,
                        width: `${rect.width * 100}%`,
                        height: `${rect.height * 100}%`,
                        background: highlight.color,
                      }}
                    />
                  ))
                )}

                {/* SELECTED TEXT PREVIEW */}

                {selectedRects.map((rect, index) => (
                  <div
                    key={index}
                    className="selected-highlight-overlay"
                    style={{
                      left: `${rect.x * 100}%`,
                      top: `${rect.y * 100}%`,
                      width: `${rect.width * 100}%`,
                      height: `${rect.height * 100}%`,
                      background: selectedColor,
                    }}
                  />
                ))}
              </div>
            </Document>
          )}
        </div>
      </section>

      {/* SAVED HIGHLIGHTS */}

      <section className="saved-highlights-section">
        <div className="viewer-section-heading">
          <div className="viewer-section-icon highlight-section-icon">
            <Highlighter size={21} />
          </div>

          <div>
            <h2>Saved Highlights</h2>
            <p>Your important highlighted PDF content.</p>
          </div>

          <span className="viewer-count-badge">
            {highlights.length}
          </span>
        </div>

        {highlights.length === 0 ? (
          <div className="no-highlights">
            <div className="viewer-empty-icon">
              <Highlighter size={27} />
            </div>

            <h3>No highlights yet</h3>

            <p>
              Select text in the PDF and save it as a highlight.
            </p>
          </div>
        ) : (
          <div className="saved-highlights-list">
            {highlights.map((highlight) => (
              <div
                key={highlight.id}
                className="saved-highlight-card"
              >
                <div
                  className="highlight-color-indicator"
                  style={{ background: highlight.color }}
                />

                <div className="saved-highlight-content">
                  <p>{highlight.text}</p>

                  <div className="saved-highlight-meta">
                    <span>
                      <FileText size={14} />
                      Page {highlight.pageNumber}
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      setPageNumber(highlight.pageNumber);
                      clearSelection();
                    }}
                    className="go-to-highlight-btn"
                  >
                    Go to Page
                    <ChevronRight size={15} />
                  </button>
                </div>

                <button
                  className="delete-highlight-btn"
                  title="Delete Highlight"
                  onClick={() =>
                    handleDeleteHighlight(highlight.id)
                  }
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* DOCUMENT NOTES */}

      <section className="viewer-notes-section">
        <div className="viewer-section-heading">
          <div className="viewer-section-icon notes-section-icon">
            <StickyNote size={21} />
          </div>

          <div>
            <h2>Notes for This Document</h2>
            <p>Your personal notes and important explanations.</p>
          </div>

          <span className="viewer-count-badge">
            {notes.length}
          </span>
        </div>

        {notes.length === 0 ? (
          <div className="no-viewer-notes">
            <div className="viewer-empty-icon">
              <StickyNote size={27} />
            </div>

            <h3>No notes added yet</h3>

            <p>
              Select PDF text and click Add Note to create your first note.
            </p>
          </div>
        ) : (
          <div className="viewer-notes-list">
            {notes.map((note) => (
              <div
                className="viewer-note-card"
                key={note.id}
              >
                <div className="viewer-note-content">
                  <p className="viewer-note-text">
                    {note.content}
                  </p>

                  <div className="viewer-note-reference">
                    <strong>Selected PDF Text</strong>
                    <p>{note.selectedText}</p>
                  </div>

                  <div className="viewer-note-meta">
                    <span>
                      <FileText size={14} />
                      Page {note.pageNumber}
                    </span>

                    <span>
                      {note.createdAt
                        ? new Date(note.createdAt).toLocaleDateString()
                        : ""}
                    </span>
                  </div>

                  <button
                    className="go-to-note-btn"
                    onClick={() => {
                      setPageNumber(note.pageNumber);
                      clearSelection();
                    }}
                  >
                    Go to Page
                    <ChevronRight size={15} />
                  </button>
                </div>

                <button
                  className="delete-viewer-note-btn"
                  onClick={() => handleDeleteNote(note.id)}
                  title="Delete Note"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  );
}

export default PDFViewer;