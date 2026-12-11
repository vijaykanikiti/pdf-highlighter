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

/**
 * REST controller responsible for handling PDF document operations.
 * Provides APIs for uploading, retrieving, viewing, downloading,
 * and deleting PDF documents.
 */
@RestController
@RequestMapping("/api/documents")
@CrossOrigin(origins = "http://localhost:5173")
public class PdfDocumentController {

    // Service layer responsible for PDF document business logic.
    private final PdfDocumentService documentService;

    /**
     * Constructor injection for the PDF document service.
     *
     * @param documentService Service used to manage PDF documents.
     */
    public PdfDocumentController(
            PdfDocumentService documentService) {

        this.documentService = documentService;
    }

    /**
     * Uploads a PDF file for a specific user.
     *
     * @param userId ID of the user uploading the document.
     * @param file PDF file received from the frontend.
     * @return HTTP 201 with document details when upload succeeds.
     */
    @PostMapping("/upload")
    public ResponseEntity<?> uploadPDF(
            @RequestParam("userId") Long userId,
            @RequestParam("file") MultipartFile file) {

        try {
            // Delegate file validation, storage, and database operations to the service.
            PdfDocumentResponse response =
                    documentService.uploadPDF(userId, file);

            // Return the uploaded document details with Created status.
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(response);

        } catch (RuntimeException e) {
            // Return a Bad Request response for invalid upload requests.
            return ResponseEntity.badRequest().body(e.getMessage());

        } catch (IOException e) {
            // Return an Internal Server Error if the file cannot be saved.
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Unable to save PDF file");
        }
    }

    /**
     * Retrieves all PDF documents belonging to a specific user.
     *
     * @param userId ID of the user whose documents are requested.
     * @return List of document details or a Not Found response.
     */
    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserDocuments(
            @PathVariable Long userId) {

        try {
            // Retrieve the user's documents through the service layer.
            List<PdfDocumentResponse> documents =
                    documentService.getUserDocuments(userId);

            // Return the document list with an OK status.
            return ResponseEntity.ok(documents);

        } catch (RuntimeException e) {
            // Return Not Found when the requested user or documents are unavailable.
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());
        }
    }

    /**
     * Retrieves the metadata of a PDF document using its ID.
     *
     * @param id Unique ID of the requested document.
     * @return Document details or a Not Found response.
     */
    @GetMapping("/{id}")
    public ResponseEntity<?> getDocument(
            @PathVariable Long id) {

        try {
            // Fetch document information from the service layer.
            return ResponseEntity.ok(
                    documentService.getDocumentById(id));

        } catch (RuntimeException e) {
            // Return Not Found if the document does not exist.
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());
        }
    }

    /**
     * Provides a PDF file for viewing directly in the browser.
     *
     * @param id Unique ID of the PDF document.
     * @return PDF resource with inline content disposition.
     */
    @GetMapping("/{id}/view")
    public ResponseEntity<?> viewPDF(
            @PathVariable Long id) {

        try {
            // Retrieve the stored PDF file as a resource.
            Resource resource = documentService.getPDFFile(id);

            // Set the PDF content type and allow inline browser viewing.
            return ResponseEntity.ok()
                    .contentType(MediaType.APPLICATION_PDF)
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline")
                    .body(resource);

        } catch (RuntimeException e) {
            // Return Not Found if the requested document is unavailable.
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());

        } catch (IOException e) {
            // Return an Internal Server Error if the PDF cannot be read.
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Unable to read PDF file");
        }
    }

    /**
     * Downloads a PDF document as an attachment.
     *
     * @param id Unique ID of the PDF document to download.
     * @return PDF resource with attachment content disposition.
     */
    @GetMapping("/{id}/download")
    public ResponseEntity<?> downloadPDF(
            @PathVariable Long id) {

        try {
            // Retrieve the requested PDF file from the service layer.
            Resource resource = documentService.getPDFFile(id);

            // Set the response headers to trigger a browser file download.
            return ResponseEntity.ok()
                    .contentType(MediaType.APPLICATION_PDF)
                    .header(
                            HttpHeaders.CONTENT_DISPOSITION,
                            "attachment; filename=\"" + resource.getFilename() + "\""
                    )
                    .body(resource);

        } catch (RuntimeException e) {
            // Return Not Found if the requested PDF does not exist.
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());

        } catch (IOException e) {
            // Return an Internal Server Error if the file cannot be downloaded.
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Unable to download PDF file");
        }
    }

    /**
     * Deletes a PDF document and its associated stored file.
     *
     * @param id Unique ID of the document to delete.
     * @return Success message or an appropriate error response.
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteDocument(
            @PathVariable Long id) {

        try {
            // Delegate document deletion and file cleanup to the service layer.
            documentService.deleteDocument(id);

            // Return a success message after deletion.
            return ResponseEntity.ok("PDF deleted successfully");

        } catch (RuntimeException e) {
            // Return Not Found if the requested document cannot be found.
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());

        } catch (IOException e) {
            // Return an Internal Server Error if the stored file cannot be deleted.
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Unable to delete PDF file");
        }
    }
}