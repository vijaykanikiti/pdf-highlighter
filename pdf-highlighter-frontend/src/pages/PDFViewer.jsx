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

// Import API functions used to manage document notes.
import {
  getNotesByDocument,
  createNote,
  deleteNote,
} from "../utils/noteApi";

// Import API functions used to manage PDF highlights.
import {
  getHighlights,
  createHighlight,
  deleteHighlight,
} from "../utils/highlightApi";

// Base URL used for communication with the Spring Boot backend.
import API_BASE_URL from "../utils/api";

// Import styles for the PDF viewer and notes sections.
import "../styles/pdf-viewer.css";
import "../styles/notes.css";

// Import the text and annotation layer styles required by react-pdf.
import "react-pdf/dist/Page/TextLayer.css";
import "react-pdf/dist/Page/AnnotationLayer.css";

// Configure the PDF.js worker required for PDF document processing.
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/build/pdf.worker.min.mjs",
  import.meta.url
).toString();

// Available colors for manually highlighting PDF text.
const highlightColors = [
  { name: "Yellow", value: "rgba(255, 230, 0, 0.45)" },
  { name: "Green", value: "rgba(0, 200, 100, 0.35)" },
  { name: "Blue", value: "rgba(0, 130, 255, 0.30)" },
  { name: "Pink", value: "rgba(255, 80, 150, 0.30)" },
];

// ==========================================
// DUPLICATE HIGHLIGHT CHECK
// ==========================================

// Checks whether two highlights represent the same selected text
// at the same position on the same PDF page.
const isSameHighlight = (first, second) => {

  // Compare page numbers and selected text before checking positions.
  if (
    Number(first.pageNumber) !== Number(second.pageNumber) ||
    first.text?.trim() !== second.text?.trim()
  ) {
    return false;
  }

  // Retrieve the position rectangles for both highlights.
  const firstRects = first.rects || [];
  const secondRects = second.rects || [];

  // Highlights must have matching, non-empty rectangle collections.
  if (
    firstRects.length === 0 ||
    secondRects.length === 0 ||
    firstRects.length !== secondRects.length
  ) {
    return false;
  }

  // Small tolerance allows minor differences in rectangle coordinates.
  const tolerance = 0.002;

  // Compare the position and dimensions of each rectangle.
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

// ==========================================
// PDF VIEWER COMPONENT
// ==========================================

function PDFViewer() {

  // Retrieve the document ID from the current URL.
  const { id } = useParams();

  // Provides navigation between application pages.
  const navigate = useNavigate();

  // Reference to the PDF page wrapper used for text selection coordinates.
  const pageWrapperRef = useRef(null);

  // Stores the loaded PDF.js document instance for searching PDF content.
  const pdfDocumentRef = useRef(null);

  // Stores the current PDF document information and its temporary URL.
  const [pdf, setPdf] = useState(null);
  const [pdfUrl, setPdfUrl] = useState(null);

  // Stores PDF page count, current page number, and zoom level.
  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1);

  // Tracks PDF loading status and any loading errors.
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==========================================
  // HIGHLIGHT STATE
  // ==========================================

  // Stores all highlights belonging to the current PDF document.
  const [highlights, setHighlights] = useState([]);

  // Tracks the saving status of manual and automatic highlights.
  const [savingHighlight, setSavingHighlight] = useState(false);
  const [savingSearchHighlights, setSavingSearchHighlights] =
    useState(false);

  // ==========================================
  // AUTOMATIC SEARCH STATE
  // ==========================================

  // Stores the search keyword, matching results, and search status.
  const [searchText, setSearchText] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [currentMatchIndex, setCurrentMatchIndex] = useState(0);
  const [searchError, setSearchError] = useState("");

  // ==========================================
  // MANUAL HIGHLIGHTING STATE
  // ==========================================

  // Stores the selected PDF text and its position rectangles.
  const [selectedText, setSelectedText] = useState("");
  const [selectedRects, setSelectedRects] = useState([]);

  // Sets the default highlight color to yellow.
  const [selectedColor, setSelectedColor] = useState(
    highlightColors[0].value
  );

  // ==========================================
  // NOTES STATE
  // ==========================================

  // Stores document notes and controls the note creation form.
  const [notes, setNotes] = useState([]);
  const [showNoteForm, setShowNoteForm] = useState(false);
  const [noteText, setNoteText] = useState("");

  // Tracks whether a note is currently being saved.
  const [savingNote, setSavingNote] = useState(false);

  // ==========================================
  // LOAD PDF
  // ==========================================

  // Fetches the selected PDF from the backend whenever the document ID changes.
  useEffect(() => {
    let objectUrl = null;
    let cancelled = false;

    // Loads the PDF file and retrieves its document information.
    const loadPDF = async () => {
      try {
        // Reset the loading state and clear previous document errors.
        setLoading(true);
        setError("");

        // Clear the previous PDF document reference and data.
        pdfDocumentRef.current = null;

        setPdf(null);
        setPdfUrl(null);

        // Reset page navigation and search information.
        setNumPages(0);
        setPageNumber(1);

        setSearchResults([]);
        setSearchError("");
        setSearchText("");

        // Request the PDF file from the Spring Boot backend.
        const response = await fetch(
          `${API_BASE_URL}/documents/${id}/view`
        );

        // Stop processing if the backend does not return a successful response.
        if (!response.ok) {
          throw new Error("Unable to fetch PDF from backend.");
        }

        // Convert the server response into a browser Blob object.
        const blob = await response.blob();

        // Prevent an empty PDF file from being displayed.
        if (blob.size === 0) {
          throw new Error("The PDF file is empty.");
        }

        // Stop processing if the component has already been cleaned up.
        if (cancelled) return;

        // Set a default name in case document details are unavailable.
        let documentName = "PDF Document";

        try {
          // Fetch additional information about the uploaded document.
          const detailsResponse = await fetch(
            `${API_BASE_URL}/documents/${id}`
          );

          if (detailsResponse.ok) {
            const documentData = await detailsResponse.json();

            // Use the available document name field.
            documentName =
              documentData.originalFileName ||
              documentData.title ||
              documentData.name ||
              documentName;
          }
        } catch (err) {
          // Log document details errors without stopping PDF loading.
          console.error("PDF details error:", err);
        }

        // Check again before updating component state.
        if (cancelled) return;

        // Store the document ID and its display name.
        setPdf({
          id: Number(id),
          name: documentName,
        });

        // Create a temporary browser URL from the downloaded PDF Blob.
        objectUrl = URL.createObjectURL(blob);

        // Store the temporary URL for rendering the PDF.
        setPdfUrl(objectUrl);
      } catch (err) {
        // Log PDF loading errors for debugging.
        console.error("PDF loading error:", err);

        // Display an error only if the component is still active.
        if (!cancelled) {
          setError("Unable to load PDF. Please try again.");
        }
      } finally {
        // Stop the loading indicator when the operation finishes.
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    // Start loading the selected PDF.
    loadPDF();

    // Cleanup function prevents outdated updates and releases the temporary URL.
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

  // Retrieves saved highlights for the current document from the backend.
  const loadHighlights = async () => {
    try {
      const data = await getHighlights(id);

      // Normalize highlight text and rectangle properties for viewer rendering.
      const formattedHighlights = (data || []).map((item) => ({
        ...item,
        text: item.selectedText || item.text || "",
        rects: item.rects || [],
      }));

      // Update the highlights displayed in the viewer.
      setHighlights(formattedHighlights);
    } catch (err) {
      // Log errors if saved highlights cannot be retrieved.
      console.error("Highlight loading error:", err);
    }
  };

  // Load saved highlights when the document ID changes.
  useEffect(() => {
    loadHighlights();
  }, [id]);

  // ==========================================
  // LOAD NOTES
  // ==========================================

  // Retrieves all notes associated with the current PDF document.
  const loadNotes = async () => {
    try {
      const data = await getNotesByDocument(id);

      // Update the notes displayed in the viewer.
      setNotes(data || []);
    } catch (err) {
      // Log errors if document notes cannot be retrieved.
      console.error("Notes loading error:", err);
    }
  };

  // Load document notes when the document ID changes.
  useEffect(() => {
    loadNotes();
  }, [id]);

  // ==========================================
  // SEARCH HELPER
  // ==========================================

  // Calculates the normalized position of matching text inside a PDF page.
  const getTextRect = (
    item,
    startIndex,
    endIndex,
    viewport,
    context,
    styles
  ) => {

    // Transform PDF text coordinates into viewport coordinates.
    const tx = pdfjs.Util.transform(
      viewport.transform,
      item.transform
    );

    // Calculate the displayed font height.
    const fontHeight = Math.hypot(tx[2], tx[3]);

    // Retrieve the original font family or use a default font.
    const fontFamily =
      styles[item.fontName]?.fontFamily || "sans-serif";

    // Configure the canvas font to measure text accurately.
    context.font = `${fontHeight}px "${fontFamily}"`;

    const fullText = item.str;

    // Measure the complete text item's width.
    const fullWidth = context.measureText(fullText).width;

    if (!fullWidth) return null;

    // Measure the text appearing before the matching portion.
    const beforeWidth = context.measureText(
      fullText.substring(0, startIndex)
    ).width;

    // Measure the matching text portion.
    const matchedWidth = context.measureText(
      fullText.substring(startIndex, endIndex)
    ).width;

    // Calculate the actual rendered width of the PDF text item.
    const actualWidth = item.width * viewport.scale;

    // Calculate the scaling ratio between measured and rendered text.
    const ratio = actualWidth / fullWidth;

    // Return normalized coordinates so the highlight can be positioned
    // correctly over the PDF page at different display sizes.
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

  // Searches for the entered keyword across every page of the PDF.
  const handleSearchPDF = async () => {

    // Validate that the search field contains text.
    if (!searchText.trim()) {
      setSearchError("Please enter text to search.");
      setSearchResults([]);
      return;
    }

    // Retrieve the currently loaded PDF.js document.
    const pdfDocument = pdfDocumentRef.current;

    // Prevent searching before the PDF has finished loading.
    if (!pdfDocument) {
      setSearchError("PDF is not loaded yet.");
      return;
    }

    try {
      // Enable the search loading state and clear previous results.
      setSearching(true);
      setSearchError("");

      setSearchResults([]);
      setCurrentMatchIndex(0);

      // Normalize the search keyword for case-insensitive matching.
      const searchTerm = searchText
        .trim()
        .toLowerCase()
        .replace(/\s+/g, " ");

      // Stores all matching text positions across the PDF.
      const results = [];

      // Create a canvas context for measuring PDF text dimensions.
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");

      // Loop through every page in the loaded PDF document.
      for (
        let pageIndex = 1;
        pageIndex <= pdfDocument.numPages;
        pageIndex++
      ) {
        // Retrieve the current PDF page.
        const page = await pdfDocument.getPage(pageIndex);

        // Create a viewport using the default scale for coordinate calculations.
        const viewport = page.getViewport({
          scale: 1,
        });

        // Extract text content and font information from the page.
        const textContent = await page.getTextContent();

        // Keep only valid text items that contain readable strings.
        const textItems = textContent.items.filter(
          (item) =>
            typeof item.str === "string" &&
            item.str.length > 0
        );

        let pageText = "";

        // Stores the original text item and its position in the combined page text.
        const itemPositions = [];

        // Combine page text while keeping track of each item's character positions.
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

        // Convert the extracted page text to lowercase for matching.
        const normalizedPageText = pageText.toLowerCase();

        let startIndex = 0;

        // Find every occurrence of the search keyword on the current page.
        while (true) {
          const matchIndex = normalizedPageText.indexOf(
            searchTerm,
            startIndex
          );

          // Stop searching the current page when no more matches exist.
          if (matchIndex === -1) break;

          const matchEnd = matchIndex + searchTerm.length;

          // Stores the rectangles covering the matched text.
          const rects = [];

          // Identify which original text items overlap with the search result.
          itemPositions.forEach((position) => {
            const overlapStart = Math.max(
              matchIndex,
              position.start
            );

            const overlapEnd = Math.min(
              matchEnd,
              position.end
            );

            // Skip text items that do not overlap with the match.
            if (overlapStart >= overlapEnd) return;

            // Calculate the matching character positions within the text item.
            const localStart = overlapStart - position.start;
            const localEnd = overlapEnd - position.start;

            // Calculate the exact position of the matching text.
            const rect = getTextRect(
              position.item,
              localStart,
              localEnd,
              viewport,
              context,
              textContent.styles
            );

            // Add valid text positions to the current search result.
            if (rect) {
              rects.push(rect);
            }
          });

          // Store the search result when at least one position is available.
          if (rects.length > 0) {
            results.push({
              id: `${pageIndex}-${matchIndex}-${results.length}`,
              pageNumber: pageIndex,
              text: searchText.trim(),
              rects,
            });
          }

          // Move forward to find the next occurrence.
          startIndex = matchIndex + 1;
        }
      }

      // Update the viewer with all matching search results.
      setSearchResults(results);

      // Display a message when the keyword is not found.
      if (results.length === 0) {
        setSearchError("No matching text found in this PDF.");
      } else {
        // Select the first result and navigate to its PDF page.
        setCurrentMatchIndex(0);
        setPageNumber(results[0].pageNumber);
      }
    } catch (err) {
      // Log search errors for debugging.
      console.error("PDF search error:", err);

      setSearchError(
        "Unable to search this PDF. Check the browser console."
      );
    } finally {
      // Stop the search loading indicator.
      setSearching(false);
    }
  };

  // ==========================================
  // SAVE ALL SEARCH RESULTS AS HIGHLIGHTS
  // WITH DUPLICATE PREVENTION
  // ==========================================

  // Saves every search result as a permanent highlight in the backend.
  const handleSaveSearchHighlights = async () => {

    // Prevent saving when the search returned no matching results.
    if (searchResults.length === 0) {
      alert("No search results available.");
      return;
    }

    try {
      // Enable the automatic highlight saving state.
      setSavingSearchHighlights(true);

      let savedCount = 0;
      let skippedCount = 0;

      // Create a copy of existing highlights for duplicate checking.
      const existingHighlights = [...highlights];

      // Process each search result individually.
      for (const result of searchResults) {
        const newHighlight = {
          pageNumber: result.pageNumber,
          text: result.text,
          rects: result.rects,
        };

        // Check whether an identical highlight already exists.
        const alreadyExists = existingHighlights.some(
          (highlight) =>
            isSameHighlight(highlight, newHighlight)
        );

        // Skip duplicate highlights instead of saving them again.
        if (alreadyExists) {
          skippedCount++;
          continue;
        }

        // Send the new highlight information to the backend.
        await createHighlight({
          documentId: Number(id),
          pageNumber: result.pageNumber,
          text: result.text,
          color: selectedColor,
          rects: result.rects,
        });

        // Add the newly saved item to the local copy.
        // This also prevents duplicates within the current save operation.
        existingHighlights.push(newHighlight);

        savedCount++;
      }

      // Refresh the saved highlights after the operation finishes.
      await loadHighlights();

      // Display the number of saved and skipped highlights.
      alert(
        `Completed!\n\nNew highlights saved: ${savedCount}\nDuplicates skipped: ${skippedCount}`
      );
    } catch (err) {
      // Log errors that occur while saving automatic highlights.
      console.error(
        "Unable to save search highlights:",
        err
      );

      alert(
        err.message ||
          "Some highlights could not be saved. Please check the console."
      );
    } finally {
      // Reset the saving state after the operation completes.
      setSavingSearchHighlights(false);
    }
  };

  // ==========================================
  // NEXT MATCH
  // ==========================================

  // Navigates to the next matching search result.
  const handleNextMatch = () => {
    if (searchResults.length === 0) return;

    // Move to the next result and return to the first after the last result.
    const nextIndex =
      (currentMatchIndex + 1) % searchResults.length;

    setCurrentMatchIndex(nextIndex);

    // Navigate to the page containing the selected search result.
    setPageNumber(searchResults[nextIndex].pageNumber);
  };

  // ==========================================
  // PREVIOUS MATCH
  // ==========================================

  // Navigates to the previous matching search result.
  const handlePreviousMatch = () => {
    if (searchResults.length === 0) return;

    // Move backward and return to the last result when necessary.
    const previousIndex =
      (currentMatchIndex - 1 + searchResults.length) %
      searchResults.length;

    setCurrentMatchIndex(previousIndex);

    // Navigate to the page containing the previous search result.
    setPageNumber(searchResults[previousIndex].pageNumber);
  };

  // ==========================================
  // PDF LOAD SUCCESS
  // ==========================================

  // Called by react-pdf after the document has been loaded successfully.
  const onDocumentLoadSuccess = (pdfDocument) => {

    // Store the PDF.js document instance for full-document searching.
    pdfDocumentRef.current = pdfDocument;

    // Retrieve and update the total number of PDF pages.
    const totalPages = pdfDocument.numPages;

    setNumPages(totalPages);

    // Check whether another page was requested through sessionStorage.
    const targetPage = Number(
      sessionStorage.getItem("targetPDFPage")
    );

    // Navigate to the requested page if it is within the valid page range.
    if (
      Number.isInteger(targetPage) &&
      targetPage >= 1 &&
      targetPage <= totalPages
    ) {
      setPageNumber(targetPage);

      // Remove the stored page number after using it.
      sessionStorage.removeItem("targetPDFPage");
    } else {
      // Open the first page when no valid target page is available.
      setPageNumber(1);
    }
  };

  // ==========================================
  // CLEAR SELECTION
  // ==========================================

  // Clears the current browser text selection and related component state.
  const clearSelection = () => {

    // Remove the selected text range from the browser.
    window.getSelection()?.removeAllRanges();

    // Reset selected text and its position rectangles.
    setSelectedText("");
    setSelectedRects([]);

    // Close the note form and clear its text.
    setShowNoteForm(false);
    setNoteText("");
  };

  // ==========================================
  // PAGE NAVIGATION
  // ==========================================

  // Moves to the previous PDF page without going below page 1.
  const previousPage = () => {
    setPageNumber((prev) => Math.max(prev - 1, 1));

    // Clear text selection when changing pages.
    clearSelection();
  };

  // Moves to the next PDF page without exceeding the total page count.
  const nextPage = () => {
    setPageNumber((prev) => Math.min(prev + 1, numPages));

    // Clear text selection when changing pages.
    clearSelection();
  };

  // ==========================================
  // ZOOM
  // ==========================================

  // Increases PDF zoom in steps of 0.2, up to a maximum of 200%.
  const zoomIn = () => {
    setScale((prev) => Math.min(prev + 0.2, 2));
  };

  // Decreases PDF zoom in steps of 0.2, down to a minimum of 60%.
  const zoomOut = () => {
    setScale((prev) => Math.max(prev - 0.2, 0.6));
  };

  // Resets the PDF zoom level to its default 100% value.
  const resetZoom = () => {
    setScale(1);
  };

  // ==========================================
  // TEXT SELECTION
  // ==========================================

  // Detects selected PDF text and calculates its position on the displayed page.
  const handleTextSelection = () => {

    // Retrieve the current browser text selection.
    const selection = window.getSelection();

    // Stop if there is no selection or the selection is collapsed.
    if (!selection || selection.isCollapsed) return;

    // Extract and trim the selected text.
    const text = selection.toString().trim();

    // Ensure valid text and a PDF page wrapper are available.
    if (!text || !pageWrapperRef.current) return;

    // Retrieve the dimensions of the displayed PDF page.
    const pageRect =
      pageWrapperRef.current.getBoundingClientRect();

    // Get the selected text range from the browser.
    const range = selection.getRangeAt(0);

    // Retrieve the screen rectangles occupied by the selected text.
    const rects = Array.from(range.getClientRects())
      .filter(
        (rect) =>
          rect.width > 0 &&
          rect.height > 0 &&
          rect.left >= pageRect.left &&
          rect.right <= pageRect.right
      )
      // Convert screen coordinates into normalized page coordinates.
      .map((rect) => ({
        x: (rect.left - pageRect.left) / pageRect.width,
        y: (rect.top - pageRect.top) / pageRect.height,
        width: rect.width / pageRect.width,
        height: rect.height / pageRect.height,
      }));

    // Ignore selections that do not produce valid page rectangles.
    if (rects.length === 0) return;

    // Store the selected text and its position for highlighting or note creation.
    setSelectedText(text);
    setSelectedRects(rects);

    // Reset the note form whenever a new text selection is made.
    setShowNoteForm(false);
    setNoteText("");
  };

  // ==========================================
  // SAVE MANUAL HIGHLIGHT
  // ==========================================

  // Saves the manually selected PDF text as a highlight.
  const handleSaveHighlight = async () => {

    // Ensure text and its position are available before saving.
    if (!selectedText || selectedRects.length === 0) {
      alert("Please select some PDF text first.");
      return;
    }

    try {
      // Enable the manual highlight saving state.
      setSavingHighlight(true);

      // Send the selected text, page, color, and position to the backend.
      await createHighlight({
        documentId: Number(id),
        pageNumber,
        text: selectedText,
        color: selectedColor,
        rects: selectedRects,
      });

      // Clear the selection after saving.
      clearSelection();

      // Reload highlights to display the newly saved item.
      await loadHighlights();

      alert("Text highlighted successfully!");
    } catch (err) {
      // Log errors that occur while saving a manual highlight.
      console.error("Highlight saving error:", err);

      alert(err.message || "Unable to save highlight.");
    } finally {
      // Reset the saving state after the operation completes.
      setSavingHighlight(false);
    }
  };

  // ==========================================
  // DELETE HIGHLIGHT
  // ==========================================

  // Deletes a saved highlight after confirmation from the user.
  const handleDeleteHighlight = async (highlightId) => {

    // Ask the user to confirm the deletion.
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this highlight?"
    );

    if (!confirmDelete) return;

    try {
      // Send the delete request to the backend.
      await deleteHighlight(highlightId);

      // Refresh the highlights list after deletion.
      await loadHighlights();
    } catch (err) {
      // Log deletion errors for debugging.
      console.error(err);

      alert("Unable to delete highlight.");
    }
  };

  // ==========================================
  // SAVE NOTE
  // ==========================================

  // Saves a personal note linked to the selected PDF text.
  const handleSaveNote = async () => {

    // A note must be associated with selected PDF text.
    if (!selectedText) {
      alert("Please select some PDF text first.");
      return;
    }

    // Prevent saving an empty note.
    if (!noteText.trim()) {
      alert("Please enter your note.");
      return;
    }

    try {
      // Enable the note saving state.
      setSavingNote(true);

      // Send the document ID, page number, selected text, and note content.
      await createNote({
        documentId: Number(id),
        pageNumber,
        selectedText,
        content: noteText.trim(),
      });

      // Clear the note form after a successful save.
      setNoteText("");
      setShowNoteForm(false);

      // Clear the selected PDF text.
      clearSelection();

      // Reload notes to display the newly created note.
      await loadNotes();

      alert("Note saved successfully!");
    } catch (err) {
      // Log errors that occur while saving notes.
      console.error("Note saving error:", err);

      alert("Unable to save note.");
    } finally {
      // Reset the note saving state.
      setSavingNote(false);
    }
  };

  // ==========================================
  // DELETE NOTE
  // ==========================================

  // Deletes an existing document note after user confirmation.
  const handleDeleteNote = async (noteId) => {

    // Ask the user to confirm the deletion.
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this note?"
    );

    if (!confirmDelete) return;

    try {
      // Send the delete request to the backend.
      await deleteNote(noteId);

      // Refresh the notes list after deletion.
      await loadNotes();
    } catch (err) {
      // Log deletion errors for debugging.
      console.error(err);

      alert("Unable to delete note.");
    }
  };

  // ==========================================
  // LOADING SCREEN
  // ==========================================

  // Display a loading screen while the PDF is being retrieved.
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

  // Display an error screen when the PDF cannot be loaded.
  if (error) {
    return (
      <div className="pdf-error">
        <div className="pdf-error-icon">
          <FileText size={42} />
        </div>

        <h2>Unable to open PDF</h2>

        <p>{error}</p>

        {/* Returns the user to the My Documents page. */}
        <button onClick={() => navigate("/documents")}>
          <ArrowLeft size={17} />
          Back to My Documents
        </button>
      </div>
    );
  }

  // Retrieve highlights belonging to the currently displayed page.
  const currentHighlights = highlights.filter(
    (item) => Number(item.pageNumber) === pageNumber
  );

  // Retrieve search results for the current page while preserving
  // their original indexes for identifying the active search match.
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

      {/* HEADER: Displays document information and navigation. */}

      <header className="pdf-viewer-header">

        {/* Returns to the My Documents page. */}
        <button
          className="back-documents-btn"
          onClick={() => navigate("/documents")}
        >
          <ArrowLeft size={18} />
          <span>My Documents</span>
        </button>

        {/* Displays the current PDF document name. */}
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

        {/* Indicates that the document is ready for viewing. */}
        <div className="pdf-header-status">
          <span className="pdf-status-dot"></span>
          Document Ready
        </div>
      </header>

      {/* TOOLBAR: Provides page navigation and zoom controls. */}

      <section className="pdf-toolbar">
        <div className="pdf-toolbar-group">
          <div className="toolbar-group-label">
            <BookOpen size={15} />
            Page Navigation
          </div>

          <div className="page-controls">

            {/* Moves to the previous page. */}
            <button
              onClick={previousPage}
              disabled={pageNumber <= 1}
            >
              <ChevronLeft size={20} />
            </button>

            {/* Displays the current page and total page count. */}
            <div className="page-number-display">
              <strong>{pageNumber}</strong>
              <span>/ {numPages}</span>
            </div>

            {/* Moves to the next page. */}
            <button
              onClick={nextPage}
              disabled={pageNumber >= numPages}
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        <div className="toolbar-divider"></div>

        {/* Provides controls for changing the PDF zoom level. */}
        <div className="pdf-toolbar-group">
          <div className="toolbar-group-label">
            <Maximize2 size={15} />
            Zoom Controls
          </div>

          <div className="zoom-controls">

            {/* Decreases the PDF zoom level. */}
            <button
              onClick={zoomOut}
              disabled={scale <= 0.6}
            >
              <ZoomOut size={18} />
            </button>

            {/* Displays the current zoom percentage and resets zoom on click. */}
            <button
              className="zoom-percentage"
              onClick={resetZoom}
            >
              {Math.round(scale * 100)}%
            </button>

            {/* Increases the PDF zoom level. */}
            <button
              onClick={zoomIn}
              disabled={scale >= 2}
            >
              <ZoomIn size={18} />
            </button>

            {/* Resets the zoom level to its default value. */}
            <button
              className="reset-zoom-btn"
              onClick={resetZoom}
            >
              <RotateCcw size={16} />
            </button>
          </div>
        </div>

        {/* Displays the total number of PDF pages. */}
        <div className="pdf-toolbar-info">
          <FileCheck size={17} />
          {numPages} Pages
        </div>
      </section>

      {/* SEARCH & AUTO HIGHLIGHT: Searches the entire PDF document. */}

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

        {/* Search input and search action button. */}
        <div className="auto-search-input-area">
          <input
            type="text"
            placeholder="Enter a word or sentence..."
            value={searchText}
            onChange={(event) => {
              // Update the search keyword and clear previous results.
              setSearchText(event.target.value);
              setSearchError("");
              setSearchResults([]);
              setCurrentMatchIndex(0);
            }}
            onKeyDown={(event) => {
              // Start searching when the Enter key is pressed.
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

        {/* Displays search validation messages and errors. */}
        {searchError && (
          <p className="auto-search-error">
            {searchError}
          </p>
        )}

        {/* Displays matching results and navigation controls. */}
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

            {/* Allows the user to move between matching search results. */}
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

            {/* Saves all search results as permanent PDF highlights. */}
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

      {/* MANUAL HIGHLIGHT CONTROLS: Provides text highlighting options. */}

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

        {/* Allows the user to choose a highlight color. */}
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

        {/* Provides actions for saving highlights and creating notes. */}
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

      {/* SELECTED TEXT: Shows the text currently selected by the user. */}

      {selectedText && (
        <section className="selected-text-preview">
          <div className="selected-text-icon">
            <CheckCircle2 size={20} />
          </div>

          <div className="selected-text-content">
            <strong>Text Selected Successfully</strong>
            <p>{selectedText}</p>
          </div>

          {/* Clears the current text selection. */}
          <button
            className="clear-selection-btn"
            onClick={clearSelection}
          >
            <X size={19} />
          </button>
        </section>
      )}

      {/* NOTE FORM: Allows the user to write a note for selected PDF text. */}

      {showNoteForm && (
        <section className="note-form">
          <div className="note-form-heading">
            <div>
              <StickyNote size={21} />
              <h3>Add Your Note</h3>
            </div>

            {/* Closes the note form and clears its input. */}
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

          {/* Displays the text to which the note is associated. */}
          <div className="note-selected-text">
            <strong>Selected PDF Text</strong>
            <p>{selectedText}</p>
          </div>

          {/* Input area for the user's personal note. */}
          <textarea
            placeholder="Write your personal note here..."
            value={noteText}
            onChange={(event) => setNoteText(event.target.value)}
            rows="4"
          />

          {/* Provides cancel and save actions for the note form. */}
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

      {/* PDF DOCUMENT: Renders the selected PDF page and highlight overlays. */}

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
            // Document component loads the PDF using its temporary browser URL.
            <Document
              file={pdfUrl}
              onLoadSuccess={onDocumentLoadSuccess}
              onLoadError={(err) => {
                // Handle errors raised during PDF rendering.
                console.error("PDF rendering error:", err);
                setError("Unable to display this PDF.");
              }}
              loading={
                <p className="pdf-loading-text">
                  Loading PDF pages...
                </p>
              }
            >
              {/* Wrapper provides the reference area for text selection
                  and positioning highlight overlays. */}
              <div
                className="pdf-page-wrapper"
                ref={pageWrapperRef}
                onMouseUp={handleTextSelection}
              >
                {/* Renders the currently selected PDF page. */}
                <Page
                  pageNumber={pageNumber}
                  scale={scale}
                  renderTextLayer={true}
                  renderAnnotationLayer={true}
                />

                {/* AUTOMATIC SEARCH HIGHLIGHTS:
                    Displays temporary overlays for matching search results. */}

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

                {/* SAVED HIGHLIGHTS:
                    Displays previously saved highlights on the current page. */}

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

                {/* SELECTED TEXT PREVIEW:
                    Displays an overlay for the text currently selected by the user. */}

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

      {/* SAVED HIGHLIGHTS: Displays all highlights belonging to this document. */}

      <section className="saved-highlights-section">
        <div className="viewer-section-heading">
          <div className="viewer-section-icon highlight-section-icon">
            <Highlighter size={21} />
          </div>

          <div>
            <h2>Saved Highlights</h2>
            <p>Your important highlighted PDF content.</p>
          </div>

          {/* Displays the total number of saved highlights. */}
          <span className="viewer-count-badge">
            {highlights.length}
          </span>
        </div>

        {/* Display an empty state when no highlights are available. */}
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
          // Display all saved highlights as individual cards.
          <div className="saved-highlights-list">
            {highlights.map((highlight) => (
              <div
                key={highlight.id}
                className="saved-highlight-card"
              >
                {/* Shows the color used for the saved highlight. */}
                <div
                  className="highlight-color-indicator"
                  style={{ background: highlight.color }}
                />

                <div className="saved-highlight-content">
                  {/* Displays the highlighted text. */}
                  <p>{highlight.text}</p>

                  {/* Displays the PDF page containing the highlight. */}
                  <div className="saved-highlight-meta">
                    <span>
                      <FileText size={14} />
                      Page {highlight.pageNumber}
                    </span>
                  </div>

                  {/* Navigates to the page containing this highlight. */}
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

                {/* Deletes the selected saved highlight. */}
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

      {/* DOCUMENT NOTES: Displays all personal notes saved for this PDF. */}

      <section className="viewer-notes-section">
        <div className="viewer-section-heading">
          <div className="viewer-section-icon notes-section-icon">
            <StickyNote size={21} />
          </div>

          <div>
            <h2>Notes for This Document</h2>
            <p>Your personal notes and important explanations.</p>
          </div>

          {/* Displays the total number of notes associated with the PDF. */}
          <span className="viewer-count-badge">
            {notes.length}
          </span>
        </div>

        {/* Display an empty state when the document has no notes. */}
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
          // Display all saved notes as individual cards.
          <div className="viewer-notes-list">
            {notes.map((note) => (
              <div
                className="viewer-note-card"
                key={note.id}
              >
                <div className="viewer-note-content">

                  {/* Displays the user's saved note content. */}
                  <p className="viewer-note-text">
                    {note.content}
                  </p>

                  {/* Shows the PDF text associated with this note. */}
                  <div className="viewer-note-reference">
                    <strong>Selected PDF Text</strong>
                    <p>{note.selectedText}</p>
                  </div>

                  {/* Displays the note's page number and creation date. */}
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

                  {/* Navigates to the PDF page associated with this note. */}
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

                {/* Deletes the selected document note. */}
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

// Makes the PDFViewer component available for use in other files.
export default PDFViewer;