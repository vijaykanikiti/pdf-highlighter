package com.pdfmanager.dto;

import java.time.LocalDateTime;

import com.pdfmanager.entity.PdfDocument;

public class PdfDocumentResponse {

    private Long id;
    private String title;
    private String originalFileName;
    private String contentType;
    private Long fileSize;
    private LocalDateTime uploadedAt;

    public PdfDocumentResponse(PdfDocument document) {

        this.id = document.getId();
        this.title = document.getTitle();
        this.originalFileName = document.getOriginalFileName();
        this.contentType = document.getContentType();
        this.fileSize = document.getFileSize();
        this.uploadedAt = document.getUploadedAt();
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getOriginalFileName() {
        return originalFileName;
    }

    public String getContentType() {
        return contentType;
    }

    public Long getFileSize() {
        return fileSize;
    }

    public LocalDateTime getUploadedAt() {
        return uploadedAt;
    }
}