package com.pdfmanager.entity;

// Import LocalDateTime to store note creation and update timestamps
import java.time.LocalDateTime;

// Import JPA annotations for entity mapping and database operations
import jakarta.persistence.*;

// Marks this class as a JPA entity mapped to a database table
@Entity

// Specifies the database table name as "notes"
@Table(name = "notes")
public class Note {

    // Primary key of the notes table
    // Automatically generates a unique ID for every note
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Stores the note content
    // TEXT supports longer content, and nullable = false makes it mandatory
    @Column(columnDefinition = "TEXT", nullable = false)
    private String content;

    // Stores the PDF text selected by the user
    // TEXT allows storing longer selected text
    @Column(columnDefinition = "TEXT")
    private String selectedText;

    // Stores the PDF page number associated with the note
    private Integer pageNumber;

    // Stores the date and time when the note is created
    // Automatically initializes with the current date and time
    private LocalDateTime createdAt = LocalDateTime.now();

    // Stores the date and time when the note was last updated
    // Initially sets the current date and time
    private LocalDateTime updatedAt = LocalDateTime.now();

    // Defines a many-to-one relationship between Note and PdfDocument
    // Multiple notes can belong to one PDF document
    // LAZY loading fetches document details only when required
    @ManyToOne(fetch = FetchType.LAZY)

    // Creates a foreign key column named document_id
    // nullable = false means every note must belong to a PDF document
    @JoinColumn(name = "document_id", nullable = false)
    private PdfDocument document;

    // Default constructor required by JPA
    public Note() {
    }

    // Automatically executes before updating an existing note
    @PreUpdate
    public void updateTimestamp() {

        // Updates the updatedAt field with the current date and time
        this.updatedAt = LocalDateTime.now();
    }

    // Returns the unique note ID
    public Long getId() {
        return id;
    }

    // Sets the note ID
    public void setId(Long id) {
        this.id = id;
    }

    // Returns the note content
    public String getContent() {
        return content;
    }

    // Sets the note content
    public void setContent(String content) {
        this.content = content;
    }

    // Returns the selected PDF text
    public String getSelectedText() {
        return selectedText;
    }

    // Sets the selected PDF text
    public void setSelectedText(String selectedText) {
        this.selectedText = selectedText;
    }

    // Returns the PDF page number associated with the note
    public Integer getPageNumber() {
        return pageNumber;
    }

    // Sets the PDF page number
    public void setPageNumber(Integer pageNumber) {
        this.pageNumber = pageNumber;
    }

    // Returns the note creation date and time
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    // Sets the note creation date and time
    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    // Returns the last updated date and time
    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    // Sets the last updated date and time
    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    // Returns the associated PDF document
    public PdfDocument getDocument() {
        return document;
    }

    // Sets the associated PDF document
    public void setDocument(PdfDocument document) {
        this.document = document;
    }
}