package com.pdfmanager.dto;

import java.util.List;

public class SummaryResponse {

    private Long documentId;
    private String documentName;
    private String summary;
    private List<String> importantPoints;
    private List<String> keywords;

    public SummaryResponse() {
    }

    public SummaryResponse(
            Long documentId,
            String documentName,
            String summary,
            List<String> importantPoints,
            List<String> keywords) {

        this.documentId = documentId;
        this.documentName = documentName;
        this.summary = summary;
        this.importantPoints = importantPoints;
        this.keywords = keywords;
    }

    public Long getDocumentId() {
        return documentId;
    }

    public String getDocumentName() {
        return documentName;
    }

    public String getSummary() {
        return summary;
    }

    public List<String> getImportantPoints() {
        return importantPoints;
    }

    public List<String> getKeywords() {
        return keywords;
    }
}