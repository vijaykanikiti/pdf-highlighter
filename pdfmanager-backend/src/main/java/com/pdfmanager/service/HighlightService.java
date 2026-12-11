package com.pdfmanager.service;

// Import List to store multiple highlight responses
import java.util.List;

// Import Service annotation to mark this class as a Spring service component
import org.springframework.stereotype.Service;

// Import DTO classes for receiving and returning highlight data
import com.pdfmanager.dto.HighlightRequest;
import com.pdfmanager.dto.HighlightResponse;

// Import entity classes representing database tables
import com.pdfmanager.entity.Highlight;
import com.pdfmanager.entity.PdfDocument;

// Import repositories to perform database operations
import com.pdfmanager.repository.HighlightRepository;
import com.pdfmanager.repository.PdfDocumentRepository;

// Marks this class as a Spring service component
// Contains business logic for managing PDF highlights
@Service
public class HighlightService {

    // Repository used to perform CRUD operations on highlights
    private final HighlightRepository highlightRepository;

    // Repository used to retrieve and check PDF documents
    private final PdfDocumentRepository documentRepository;

    // Constructor injection to initialize the required repositories
    public HighlightService(
            HighlightRepository highlightRepository,
            PdfDocumentRepository documentRepository) {

        this.highlightRepository = highlightRepository;
        this.documentRepository = documentRepository;
    }

    // Create a new highlight for a PDF document
    public HighlightResponse createHighlight(
            HighlightRequest request) {

        // Check whether the document ID is provided
        if (request.getDocumentId() == null) {
            throw new RuntimeException("Document ID is required");
        }

        // Check whether the selected text is null or empty
        if (request.getSelectedText() == null ||
                request.getSelectedText().trim().isEmpty()) {
            throw new RuntimeException("Selected text is required");
        }

        // Validate the PDF page number
        // Page numbers must start from 1
        if (request.getPageNumber() == null ||
                request.getPageNumber() < 1) {
            throw new RuntimeException("Valid page number is required");
        }

        // Retrieve the PDF document using its ID
        // Throws an exception if the document does not exist
        PdfDocument document = documentRepository
                .findById(request.getDocumentId())
                .orElseThrow(() ->
                        new RuntimeException("Document not found"));

        // Create a new Highlight entity object
        Highlight highlight = new Highlight();

        // Set the selected text after removing unnecessary spaces
        highlight.setSelectedText(request.getSelectedText().trim());

        // Set the highlight color
        // If no color is provided, use yellow as the default color
        highlight.setColor(
                request.getColor() == null ||
                request.getColor().trim().isEmpty()
                ? "#FFFF00"
                : request.getColor()
        );

        // Set the PDF page number where the text is highlighted
        highlight.setPageNumber(request.getPageNumber());

        // Set the starting character position of the selected text
        highlight.setStartOffset(request.getStartOffset());

        // Set the ending character position of the selected text
        highlight.setEndOffset(request.getEndOffset());

        // Store the rectangular coordinates of the highlighted text
        highlight.setRects(request.getRects());

        // Associate the highlight with the corresponding PDF document
        highlight.setDocument(document);

        // Save the highlight entity into the database
        Highlight savedHighlight =
                highlightRepository.save(highlight);

        // Convert the saved entity into a response DTO and return it
        return new HighlightResponse(savedHighlight);
    }

    // Get all highlights associated with a specific PDF document
    public List<HighlightResponse> getHighlightsByDocument(
            Long documentId) {

        // Check whether the requested PDF document exists
        if (!documentRepository.existsById(documentId)) {
            throw new RuntimeException("Document not found");
        }

        // Retrieve highlights belonging to the specified document
        // Sort the highlights by creation date in descending order
        // Convert each Highlight entity into a HighlightResponse DTO
        return highlightRepository
                .findByDocument_IdOrderByCreatedAtDesc(documentId)
                .stream()
                .map(HighlightResponse::new)
                .toList();
    }

    // Update the color of an existing highlight
    public HighlightResponse updateHighlightColor(
            Long id, String color) {

        // Validate the highlight color using a hexadecimal color pattern
        // Accepts colors in the format #RRGGBB
        if (color == null ||
                !color.matches("^#[0-9a-fA-F]{6}$")) {
            throw new RuntimeException("Invalid highlight color");
        }

        // Find the highlight using its ID
        // Throws an exception if the highlight does not exist
        Highlight highlight = highlightRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Highlight not found"));

        // Update the existing highlight color
        highlight.setColor(color);

        // Save the updated highlight into the database
        Highlight updated =
                highlightRepository.save(highlight);

        // Convert the updated entity into a response DTO
        return new HighlightResponse(updated);
    }

    // Delete an existing highlight using its ID
    public void deleteHighlight(Long id) {

        // Find the highlight in the database
        // Throws an exception if the highlight does not exist
        Highlight highlight = highlightRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Highlight not found"));

        // Delete the selected highlight from the database
        highlightRepository.delete(highlight);
    }
}