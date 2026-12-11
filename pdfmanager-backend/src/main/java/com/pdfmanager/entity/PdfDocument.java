package com.pdfmanager.entity;

import java.time.LocalDateTime;

import jakarta.persistence.*;

// Entity class representing PDF documents stored in the application.
// Maps this Java class to the pdf_documents table in the database.
@Entity
@Table(name = "pdf_documents")
public class PdfDocument {

    // Primary key of the PDF document.
    // The database automatically generates the ID.
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Title displayed for the uploaded PDF document.
    private String title;

    // Original name of the PDF file uploaded by the user.
    private String originalFileName;

    // Unique name assigned to the file when it is stored on the server.
    private String storedFileName;

    // File system path where the PDF document is stored.
    private String filePath;

    // MIME type of the uploaded file.
    private String contentType;

    // Size of the uploaded PDF file in bytes.
    private Long fileSize;

    // Date and time when the PDF document was uploaded.
    // Defaults to the current date and time.
    private LocalDateTime uploadedAt = LocalDateTime.now();

    // Defines a many-to-one relationship between PDF documents and users.
    // Multiple PDF documents can belong to one user.
    // The user relationship is loaded only when required.
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    // Default constructor required by JPA.
    public PdfDocument() {
    }

    // Returns the unique ID of the PDF document.
    public Long getId() {
        return id;
    }

    // Sets the ID of the PDF document.
    public void setId(Long id) {
        this.id = id;
    }

    // Returns the title of the PDF document.
    public String getTitle() {
        return title;
    }

    // Sets the title of the PDF document.
    public void setTitle(String title) {
        this.title = title;
    }

    // Returns the original uploaded file name.
    public String getOriginalFileName() {
        return originalFileName;
    }

    // Sets the original uploaded file name.
    public void setOriginalFileName(String originalFileName) {
        this.originalFileName = originalFileName;
    }

    // Returns the stored file name used on the server.
    public String getStoredFileName() {
        return storedFileName;
    }

    // Sets the stored file name.
    public void setStoredFileName(String storedFileName) {
        this.storedFileName = storedFileName;
    }

    // Returns the file system path of the PDF.
    public String getFilePath() {
        return filePath;
    }

    // Sets the file system path of the PDF.
    public void setFilePath(String filePath) {
        this.filePath = filePath;
    }

    // Returns the content type of the uploaded file.
    public String getContentType() {
        return contentType;
    }

    // Sets the content type of the uploaded file.
    public void setContentType(String contentType) {
        this.contentType = contentType;
    }

    // Returns the PDF file size in bytes.
    public Long getFileSize() {
        return fileSize;
    }

    // Sets the PDF file size.
    public void setFileSize(Long fileSize) {
        this.fileSize = fileSize;
    }

    // Returns the date and time when the document was uploaded.
    public LocalDateTime getUploadedAt() {
        return uploadedAt;
    }

    // Updates the document upload date and time.
    public void setUploadedAt(LocalDateTime uploadedAt) {
        this.uploadedAt = uploadedAt;
    }

    // Returns the user associated with this PDF document.
    public User getUser() {
        return user;
    }

    // Associates the PDF document with a user.
    public void setUser(User user) {
        this.user = user;
    }
}