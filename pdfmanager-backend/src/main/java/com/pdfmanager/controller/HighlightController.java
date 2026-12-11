package com.pdfmanager.controller;

// Import List to store multiple highlight responses
import java.util.List;

// Import HTTP status codes and ResponseEntity for handling API responses
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

// Import Spring annotations for REST API endpoints
import org.springframework.web.bind.annotation.*;

// Import DTO classes for receiving and sending highlight data
import com.pdfmanager.dto.HighlightRequest;
import com.pdfmanager.dto.HighlightResponse;

// Import service class that contains highlight business logic
import com.pdfmanager.service.HighlightService;

// Marks this class as a REST controller to handle HTTP requests and return JSON responses
@RestController

// Defines the base URL for all highlight-related API endpoints
@RequestMapping("/api/highlights")

// Allows the React frontend running on port 5173 to access these APIs
@CrossOrigin(origins = "http://localhost:5173")
public class HighlightController {

    // Declare the HighlightService to handle highlight-related operations
    private final HighlightService highlightService;

    // Constructor injection to initialize the HighlightService dependency
    public HighlightController(HighlightService highlightService) {
        this.highlightService = highlightService;
    }

    // Create a new highlight
    // Handles POST requests to /api/highlights
    @PostMapping
    public ResponseEntity<?> createHighlight(
            // Receives highlight details from the frontend request body
            @RequestBody HighlightRequest request) {

        try {
            // Calls the service layer to save the new highlight
            HighlightResponse response =
                    highlightService.createHighlight(request);

            // Returns HTTP 201 (CREATED) with the saved highlight details
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(response);

        } catch (RuntimeException e) {
            // Returns HTTP 400 (BAD REQUEST) if an error occurs
            return ResponseEntity.badRequest()
                    .body(e.getMessage());
        }
    }

    // Get all highlights belonging to a specific PDF document
    // Handles GET requests to /api/highlights/document/{documentId}
    @GetMapping("/document/{documentId}")
    public ResponseEntity<?> getHighlights(
            // Extracts the PDF document ID from the URL
            @PathVariable Long documentId) {

        try {
            // Retrieves all highlights associated with the given document ID
            List<HighlightResponse> highlights =
                    highlightService.getHighlightsByDocument(documentId);

            // Returns HTTP 200 (OK) with the list of highlights
            return ResponseEntity.ok(highlights);

        } catch (RuntimeException e) {
            // Returns HTTP 404 (NOT FOUND) if the document or highlights cannot be found
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());
        }
    }

    // Update the color of an existing highlight
    // Handles PUT requests to /api/highlights/{id}/color
    @PutMapping("/{id}/color")
    public ResponseEntity<?> updateColor(
            // Extracts the highlight ID from the URL
            @PathVariable Long id,

            // Receives the new highlight color as a request parameter
            @RequestParam String color) {

        try {
            // Calls the service layer to update the highlight color
            return ResponseEntity.ok(
                    highlightService.updateHighlightColor(id, color));

        } catch (RuntimeException e) {
            // Returns HTTP 400 (BAD REQUEST) if the update fails
            return ResponseEntity.badRequest()
                    .body(e.getMessage());
        }
    }

    // Delete an existing highlight
    // Handles DELETE requests to /api/highlights/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteHighlight(
            // Extracts the highlight ID from the URL
            @PathVariable Long id) {

        try {
            // Calls the service layer to delete the selected highlight
            highlightService.deleteHighlight(id);

            // Returns HTTP 200 (OK) with a success message
            return ResponseEntity.ok(
                    "Highlight deleted successfully");

        } catch (RuntimeException e) {
            // Returns HTTP 404 (NOT FOUND) if the highlight does not exist
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());
        }
    }
}