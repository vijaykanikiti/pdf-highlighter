package com.pdfmanager.dto;

import java.time.LocalDateTime;

import com.pdfmanager.entity.Highlight;

import java.util.List;
import java.util.Map;

public class HighlightResponse {

    private Long id;

    private Long documentId;

    private String selectedText;

    private String color;

    private Integer pageNumber;

    private Integer startOffset;

    private Integer endOffset;

    private LocalDateTime createdAt;
    
    private List<Map<String, Double>> rects;
    
    

    public HighlightResponse(Highlight highlight) {

        this.id = highlight.getId();
        this.documentId = highlight.getDocument().getId();
        this.selectedText = highlight.getSelectedText();
        this.color = highlight.getColor();
        this.pageNumber = highlight.getPageNumber();
        this.startOffset = highlight.getStartOffset();
        this.endOffset = highlight.getEndOffset();
        this.createdAt = highlight.getCreatedAt();
        
        this.rects = highlight.getRects();
    }

    public Long getId() {
        return id;
    }

    public Long getDocumentId() {
        return documentId;
    }

    public String getSelectedText() {
        return selectedText;
    }

    public String getColor() {
        return color;
    }

    public Integer getPageNumber() {
        return pageNumber;
    }

    public Integer getStartOffset() {
        return startOffset;
    }

    public Integer getEndOffset() {
        return endOffset;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
    
    public List<Map<String, Double>> getRects() {
        return rects;
    }
}