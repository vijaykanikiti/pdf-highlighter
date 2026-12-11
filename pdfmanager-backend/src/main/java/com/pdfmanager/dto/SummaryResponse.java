package com.pdfmanager.dto;

// Import List to store multiple important points and keywords.
import java.util.List;

// DTO class used to send PDF summary information from the backend to the frontend.
public class SummaryResponse {

    // Stores the unique ID of the PDF document.
    private Long documentId;

    // Stores the name of the PDF document.
    private String documentName;

    // Stores the generated summary of the PDF document.
    private String summary;

    // Stores a list of important points extracted from the PDF.
    private List<String> importantPoints;

    // Stores a list of important keywords identified in the PDF.
    private List<String> keywords;

    // Default constructor.
    // Used to create an empty SummaryResponse object.
    public SummaryResponse() {
    }

    // Parameterized constructor used to initialize all summary response fields.
    public SummaryResponse(
            Long documentId,
            String documentName,
            String summary,
            List<String> importantPoints,
            List<String> keywords) {

        // Assigns the PDF document ID.
        this.documentId = documentId;

        // Assigns the PDF document name.
        this.documentName = documentName;

        // Assigns the generated summary.
        this.summary = summary;

        // Assigns the list of important points.
        this.importantPoints = importantPoints;

        // Assigns the list of keywords.
        this.keywords = keywords;
    }

    // Returns the PDF document ID.
    public Long getDocumentId() {
        return documentId;
    }

    // Returns the PDF document name.
    public String getDocumentName() {
        return documentName;
    }

    // Returns the generated summary.
    public String getSummary() {
        return summary;
    }

    // Returns the list of important points.
    public List<String> getImportantPoints() {
        return importantPoints;
    }

    // Returns the list of keywords.
    public List<String> getKeywords() {
        return keywords;
    }
}