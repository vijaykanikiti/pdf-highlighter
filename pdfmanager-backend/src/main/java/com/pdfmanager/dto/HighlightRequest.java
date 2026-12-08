package com.pdfmanager.dto;

import java.util.List;
import java.util.Map;

public class HighlightRequest {

    private Long documentId;

    private String selectedText;

    private String color;

    private Integer pageNumber;

    private Integer startOffset;

    private Integer endOffset;
    
    private List<Map<String, Double>> rects;

    public HighlightRequest() {
    }

    public Long getDocumentId() {
        return documentId;
    }

    public void setDocumentId(Long documentId) {
        this.documentId = documentId;
    }

    public String getSelectedText() {
        return selectedText;
    }

    public void setSelectedText(String selectedText) {
        this.selectedText = selectedText;
    }

    public String getColor() {
        return color;
    }

    public void setColor(String color) {
        this.color = color;
    }

    public Integer getPageNumber() {
        return pageNumber;
    }

    public void setPageNumber(Integer pageNumber) {
        this.pageNumber = pageNumber;
    }

    public Integer getStartOffset() {
        return startOffset;
    }

    public void setStartOffset(Integer startOffset) {
        this.startOffset = startOffset;
    }

    public Integer getEndOffset() {
        return endOffset;
    }

    public void setEndOffset(Integer endOffset) {
        this.endOffset = endOffset;
    }
    
    public List<Map<String, Double>> getRects() {
        return rects;
    }

    public void setRects(List<Map<String, Double>> rects) {
        this.rects = rects;
    }
}