package com.pdfmanager.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.pdfmanager.dto.HighlightRequest;
import com.pdfmanager.dto.HighlightResponse;
import com.pdfmanager.entity.Highlight;
import com.pdfmanager.entity.PdfDocument;
import com.pdfmanager.repository.HighlightRepository;
import com.pdfmanager.repository.PdfDocumentRepository;

@Service
public class HighlightService {

    private final HighlightRepository highlightRepository;
    private final PdfDocumentRepository documentRepository;

    public HighlightService(
            HighlightRepository highlightRepository,
            PdfDocumentRepository documentRepository) {

        this.highlightRepository = highlightRepository;
        this.documentRepository = documentRepository;
    }

    // Create highlight
    public HighlightResponse createHighlight(
            HighlightRequest request) {

        if (request.getDocumentId() == null) {
            throw new RuntimeException("Document ID is required");
        }

        if (request.getSelectedText() == null ||
                request.getSelectedText().trim().isEmpty()) {
            throw new RuntimeException("Selected text is required");
        }

        if (request.getPageNumber() == null ||
                request.getPageNumber() < 1) {
            throw new RuntimeException("Valid page number is required");
        }

        PdfDocument document = documentRepository
                .findById(request.getDocumentId())
                .orElseThrow(() ->
                        new RuntimeException("Document not found"));

        Highlight highlight = new Highlight();

        highlight.setSelectedText(request.getSelectedText().trim());

        highlight.setColor(
                request.getColor() == null ||
                request.getColor().trim().isEmpty()
                ? "#FFFF00"
                : request.getColor()
        );

        highlight.setPageNumber(request.getPageNumber());
        highlight.setStartOffset(request.getStartOffset());
        highlight.setEndOffset(request.getEndOffset());
        highlight.setRects(request.getRects());
        highlight.setDocument(document);

        Highlight savedHighlight =
                highlightRepository.save(highlight);

        return new HighlightResponse(savedHighlight);
    }

    // Get highlights by PDF document
    public List<HighlightResponse> getHighlightsByDocument(
            Long documentId) {

        if (!documentRepository.existsById(documentId)) {
            throw new RuntimeException("Document not found");
        }

        return highlightRepository
                .findByDocument_IdOrderByCreatedAtDesc(documentId)
                .stream()
                .map(HighlightResponse::new)
                .toList();
    }

    // Update highlight color
    public HighlightResponse updateHighlightColor(
            Long id, String color) {

        if (color == null ||
                !color.matches("^#[0-9a-fA-F]{6}$")) {
            throw new RuntimeException("Invalid highlight color");
        }

        Highlight highlight = highlightRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Highlight not found"));

        highlight.setColor(color);

        Highlight updated =
                highlightRepository.save(highlight);

        return new HighlightResponse(updated);
    }

    // Delete highlight
    public void deleteHighlight(Long id) {

        Highlight highlight = highlightRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Highlight not found"));

        highlightRepository.delete(highlight);
    }
}