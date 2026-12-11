package com.pdfmanager.dto;

// Import List to store multiple rectangle coordinate objects.
import java.util.List;

// Import Map to store rectangle coordinates as key-value pairs.
import java.util.Map;

// DTO class used to receive highlight details from the frontend.
public class HighlightRequest {

    // Stores the ID of the PDF document where the highlight is created.
    private Long documentId;

    // Stores the text selected by the user from the PDF.
    private String selectedText;

    // Stores the color selected for the highlight.
    private String color;

    // Stores the page number where the selected text appears.
    private Integer pageNumber;

    // Stores the starting character position of the selected text.
    private Integer startOffset;

    // Stores the ending character position of the selected text.
    private Integer endOffset;

    // Stores the rectangular positions of the highlight on the PDF page.
    // Each Map contains coordinate values represented as Double numbers.
    private List<Map<String, Double>> rects;

    // Default constructor.
    // Used by Spring to create an object when converting JSON data into this DTO.
    public HighlightRequest() {
    }

    // Returns the PDF document ID.
    public Long getDocumentId() {
        return documentId;
    }

    // Sets the PDF document ID.
    public void setDocumentId(Long documentId) {
        this.documentId = documentId;
    }

    // Returns the selected text from the PDF.
    public String getSelectedText() {
        return selectedText;
    }

    // Sets the selected text.
    public void setSelectedText(String selectedText) {
        this.selectedText = selectedText;
    }

    // Returns the highlight color.
    public String getColor() {
        return color;
    }

    // Sets the highlight color.
    public void setColor(String color) {
        this.color = color;
    }

    // Returns the PDF page number.
    public Integer getPageNumber() {
        return pageNumber;
    }

    // Sets the PDF page number.
    public void setPageNumber(Integer pageNumber) {
        this.pageNumber = pageNumber;
    }

    // Returns the starting character position of the selected text.
    public Integer getStartOffset() {
        return startOffset;
    }

    // Sets the starting character position.
    public void setStartOffset(Integer startOffset) {
        this.startOffset = startOffset;
    }

    // Returns the ending character position of the selected text.
    public Integer getEndOffset() {
        return endOffset;
    }

    // Sets the ending character position.
    public void setEndOffset(Integer endOffset) {
        this.endOffset = endOffset;
    }

    // Returns the list of rectangle coordinates for the highlight.
    public List<Map<String, Double>> getRects() {
        return rects;
    }

    // Sets the rectangle coordinates received from the frontend.
    public void setRects(List<Map<String, Double>> rects) {
        this.rects = rects;
    }
}