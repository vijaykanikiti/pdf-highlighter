package com.pdfmanager.dto;

import java.time.LocalDateTime;

import com.pdfmanager.entity.Note;

public class NoteResponse {

    private Long id;

    private Long documentId;

    private String content;

    private String selectedText;

    private Integer pageNumber;

    private LocalDateTime createdAt;

    private LocalDateTime updatedAt;

    public NoteResponse(Note note) {

        this.id = note.getId();
        this.documentId = note.getDocument().getId();
        this.content = note.getContent();
        this.selectedText = note.getSelectedText();
        this.pageNumber = note.getPageNumber();
        this.createdAt = note.getCreatedAt();
        this.updatedAt = note.getUpdatedAt();
    }

    public Long getId() {
        return id;
    }

    public Long getDocumentId() {
        return documentId;
    }

    public String getContent() {
        return content;
    }

    public String getSelectedText() {
        return selectedText;
    }

    public Integer getPageNumber() {
        return pageNumber;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}