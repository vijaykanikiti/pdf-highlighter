package com.pdfmanager.controller;

import java.io.IOException;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.pdfmanager.dto.SummaryResponse;
import com.pdfmanager.service.SummaryService;

@RestController
@RequestMapping("/api/summaries")
@CrossOrigin(origins = "http://localhost:5173")
public class SummaryController {

    private final SummaryService summaryService;

    public SummaryController(SummaryService summaryService) {
        this.summaryService = summaryService;
    }

    // Generate PDF summary
    @PostMapping("/document/{documentId}")
    public ResponseEntity<?> generateSummary(
            @PathVariable Long documentId) {

        try {

            SummaryResponse response =
                    summaryService.generateSummary(documentId);

            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {

            return ResponseEntity.badRequest()
                    .body(e.getMessage());

        } catch (IOException e) {

            return ResponseEntity.status(
                    HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Unable to read PDF document");
        }
    }
}