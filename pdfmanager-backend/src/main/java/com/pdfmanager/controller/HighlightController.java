package com.pdfmanager.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.pdfmanager.dto.HighlightRequest;
import com.pdfmanager.dto.HighlightResponse;
import com.pdfmanager.service.HighlightService;

@RestController
@RequestMapping("/api/highlights")
@CrossOrigin(origins = "http://localhost:5173")
public class HighlightController {

    private final HighlightService highlightService;

    public HighlightController(HighlightService highlightService) {
        this.highlightService = highlightService;
    }

    // Create highlight
    @PostMapping
    public ResponseEntity<?> createHighlight(
            @RequestBody HighlightRequest request) {

        try {
            HighlightResponse response =
                    highlightService.createHighlight(request);

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(response);

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(e.getMessage());
        }
    }

    // Get highlights by document
    @GetMapping("/document/{documentId}")
    public ResponseEntity<?> getHighlights(
            @PathVariable Long documentId) {

        try {
            List<HighlightResponse> highlights =
                    highlightService.getHighlightsByDocument(documentId);

            return ResponseEntity.ok(highlights);

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());
        }
    }

    // Update highlight color
    @PutMapping("/{id}/color")
    public ResponseEntity<?> updateColor(
            @PathVariable Long id,
            @RequestParam String color) {

        try {
            return ResponseEntity.ok(
                    highlightService.updateHighlightColor(id, color));

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(e.getMessage());
        }
    }

    // Delete highlight
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteHighlight(
            @PathVariable Long id) {

        try {
            highlightService.deleteHighlight(id);

            return ResponseEntity.ok(
                    "Highlight deleted successfully");

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());
        }
    }
}