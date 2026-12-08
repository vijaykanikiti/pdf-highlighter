package com.pdfmanager.controller;

import java.io.IOException;
import java.util.List;

import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.pdfmanager.dto.PdfDocumentResponse;
import com.pdfmanager.service.PdfDocumentService;

@RestController
@RequestMapping("/api/documents")
@CrossOrigin(origins = "http://localhost:5173")
public class PdfDocumentController {

    private final PdfDocumentService documentService;

    public PdfDocumentController(
            PdfDocumentService documentService) {

        this.documentService = documentService;
    }

    // Upload PDF
    @PostMapping("/upload")
    public ResponseEntity<?> uploadPDF(
            @RequestParam("userId") Long userId,
            @RequestParam("file") MultipartFile file) {

        try {
            PdfDocumentResponse response =
                    documentService.uploadPDF(userId, file);

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(response);

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(e.getMessage());

        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Unable to save PDF file");
        }
    }

    // Get all documents of a user
    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserDocuments(
            @PathVariable Long userId) {

        try {
            List<PdfDocumentResponse> documents =
                    documentService.getUserDocuments(userId);

            return ResponseEntity.ok(documents);

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());
        }
    }

    // Get document details
    @GetMapping("/{id}")
    public ResponseEntity<?> getDocument(
            @PathVariable Long id) {

        try {
            return ResponseEntity.ok(
                    documentService.getDocumentById(id));

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());
        }
    }

    // View PDF in browser
    @GetMapping("/{id}/view")
    public ResponseEntity<?> viewPDF(
            @PathVariable Long id) {

        try {
            Resource resource = documentService.getPDFFile(id);

            return ResponseEntity.ok()
                    .contentType(MediaType.APPLICATION_PDF)
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline")
                    .body(resource);

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());

        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Unable to read PDF file");
        }
    }

    // Download PDF
    @GetMapping("/{id}/download")
    public ResponseEntity<?> downloadPDF(
            @PathVariable Long id) {

        try {
            Resource resource = documentService.getPDFFile(id);

            return ResponseEntity.ok()
                    .contentType(MediaType.APPLICATION_PDF)
                    .header(
                            HttpHeaders.CONTENT_DISPOSITION,
                            "attachment; filename=\"" + resource.getFilename() + "\""
                    )
                    .body(resource);

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());

        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Unable to download PDF file");
        }
    }

    // Delete PDF
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteDocument(
            @PathVariable Long id) {

        try {
            documentService.deleteDocument(id);

            return ResponseEntity.ok("PDF deleted successfully");

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());

        } catch (IOException e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Unable to delete PDF file");
        }
    }
}