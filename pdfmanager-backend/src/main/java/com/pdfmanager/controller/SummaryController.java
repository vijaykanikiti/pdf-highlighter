package com.pdfmanager.controller;

// Import IOException to handle PDF file reading errors
import java.io.IOException;

// Import HTTP status codes and ResponseEntity to handle API responses
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

// Import Spring annotations for REST API development
import org.springframework.web.bind.annotation.*;

// Import DTO class for returning the generated PDF summary
import com.pdfmanager.dto.SummaryResponse;

// Import service class that contains summary generation logic
import com.pdfmanager.service.SummaryService;

// Marks this class as a REST controller to handle HTTP requests
@RestController

// Defines the base URL for all summary-related API endpoints
@RequestMapping("/api/summaries")

// Allows the React frontend running on port 5173 to access these APIs
@CrossOrigin(origins = "http://localhost:5173")
public class SummaryController {

    // Declare SummaryService to handle PDF summary operations
    private final SummaryService summaryService;

    // Constructor injection to initialize the SummaryService dependency
    public SummaryController(SummaryService summaryService) {
        this.summaryService = summaryService;
    }

    // Generate a summary for a specific PDF document
    // Handles POST requests to /api/summaries/document/{documentId}
    @PostMapping("/document/{documentId}")
    public ResponseEntity<?> generateSummary(
            // Extracts the PDF document ID from the URL
            @PathVariable Long documentId) {

        try {

            // Calls the service layer to generate a summary for the selected PDF
            SummaryResponse response =
                    summaryService.generateSummary(documentId);

            // Returns HTTP 200 (OK) with the generated summary
            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {

            // Returns HTTP 400 (BAD REQUEST) if a runtime error occurs
            return ResponseEntity.badRequest()
                    .body(e.getMessage());

        } catch (IOException e) {

            // Returns HTTP 500 (INTERNAL SERVER ERROR) if PDF reading fails
            return ResponseEntity.status(
                    HttpStatus.INTERNAL_SERVER_ERROR)

                    // Sends an error message to the frontend
                    .body("Unable to read PDF document");
        }
    }
}