package com.pdfmanager.dto;

import java.time.LocalDateTime;

import com.pdfmanager.entity.PdfDocument;

// Data Transfer Object (DTO) used to send PDF document details
// from the backend to the frontend without exposing the complete entity.
public class PdfDocumentResponse {

    // Unique ID of the PDF document.
    private Long id;

    // Display title of the PDF document.
    private String title;

    // Original name of the uploaded PDF file.
    private String originalFileName;

    // MIME type of the PDF document.
    private String contentType;

    // Size of the PDF file in bytes.
    private Long fileSize;

    // Date and time when the PDF document was uploaded.
    private LocalDateTime uploadedAt;

    // Constructor that converts a PdfDocument entity into a response DTO.
    public PdfDocumentResponse(PdfDocument document) {

        // Copy the required document details into the response object.
        this.id = document.getId();
        this.title = document.getTitle();
        this.originalFileName = document.getOriginalFileName();
        this.contentType = document.getContentType();
        this.fileSize = document.getFileSize();
        this.uploadedAt = document.getUploadedAt();
    }

    // Returns the PDF document ID.
    public Long getId() {
        return id;
    }

    // Returns the document title.
    public String getTitle() {
        return title;
    }

    // Returns the original uploaded file name.
    public String getOriginalFileName() {
        return originalFileName;
    }

    // Returns the document content type.
    public String getContentType() {
        return contentType;
    }

    // Returns the PDF file size in bytes.
    public Long getFileSize() {
        return fileSize;
    }

    // Returns the document upload date and time.
    public LocalDateTime getUploadedAt() {
        return uploadedAt;
    }
}