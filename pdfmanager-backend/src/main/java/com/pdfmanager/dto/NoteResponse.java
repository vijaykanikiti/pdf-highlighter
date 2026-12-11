package com.pdfmanager.dto;

// Import LocalDateTime to store note creation and update timestamps.
import java.time.LocalDateTime;

// Import Note entity to receive note information from the database.
import com.pdfmanager.entity.Note;

// DTO class used to send note details from the backend to the frontend.
public class NoteResponse {

    // Stores the unique ID of the note.
    private Long id;

    // Stores the ID of the PDF document associated with this note.
    private Long documentId;

    // Stores the actual note content written by the user.
    private String content;

    // Stores the text selected by the user from the PDF.
    private String selectedText;

    // Stores the PDF page number where the note is associated.
    private Integer pageNumber;

    // Stores the date and time when the note was created.
    private LocalDateTime createdAt;

    // Stores the date and time when the note was last updated.
    private LocalDateTime updatedAt;

    // Constructor that converts a Note entity into a NoteResponse DTO.
    public NoteResponse(Note note) {

        // Get the note ID from the Note entity.
        this.id = note.getId();

        // Get the associated PDF document ID.
        this.documentId = note.getDocument().getId();

        // Get the note content.
        this.content = note.getContent();

        // Get the selected PDF text.
        this.selectedText = note.getSelectedText();

        // Get the page number associated with the note.
        this.pageNumber = note.getPageNumber();

        // Get the note creation timestamp.
        this.createdAt = note.getCreatedAt();

        // Get the note's last updated timestamp.
        this.updatedAt = note.getUpdatedAt();
    }

    // Returns the unique note ID.
    public Long getId() {
        return id;
    }

    // Returns the associated PDF document ID.
    public Long getDocumentId() {
        return documentId;
    }

    // Returns the note content.
    public String getContent() {
        return content;
    }

    // Returns the selected text from the PDF.
    public String getSelectedText() {
        return selectedText;
    }

    // Returns the PDF page number.
    public Integer getPageNumber() {
        return pageNumber;
    }

    // Returns the note creation date and time.
    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    // Returns the note's last updated date and time.
    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}