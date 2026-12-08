package com.pdfmanager.service;

import java.io.File;
import java.io.IOException;
import java.util.*;
import java.util.stream.Collectors;

import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;

import com.pdfmanager.dto.SummaryResponse;
import com.pdfmanager.entity.PdfDocument;
import com.pdfmanager.repository.PdfDocumentRepository;

@Service
public class SummaryService {

    private final PdfDocumentRepository documentRepository;

    public SummaryService(PdfDocumentRepository documentRepository) {
        this.documentRepository = documentRepository;
    }

    // Generate PDF summary
    public SummaryResponse generateSummary(Long documentId)
            throws IOException {

        PdfDocument pdf = documentRepository.findById(documentId)
                .orElseThrow(() ->
                        new RuntimeException("PDF document not found"));

        File file = new File(pdf.getFilePath());

        if (!file.exists() || !file.isFile()) {
            throw new RuntimeException("PDF file not found");
        }

        String extractedText;

        try (PDDocument document = Loader.loadPDF(file)) {

            PDFTextStripper stripper = new PDFTextStripper();

            extractedText = stripper.getText(document);
        }

        if (extractedText == null ||
                extractedText.trim().isEmpty()) {

            throw new RuntimeException(
                    "No readable text found in this PDF");
        }

        List<String> sentences = Arrays.stream(
                extractedText.replaceAll("\\s+", " ")
                        .split("(?<=[.!?])\\s+"))
                .map(String::trim)
                .filter(s -> s.length() > 30)
                .toList();

        if (sentences.isEmpty()) {
            throw new RuntimeException(
                    "Not enough text to generate a summary");
        }

        Map<String, Integer> wordFrequency = new HashMap<>();

        String[] stopWords = {
            "the", "is", "are", "was", "were", "a", "an",
            "and", "or", "of", "to", "in", "on", "for",
            "with", "this", "that", "it", "as", "by",
            "from", "be", "has", "have", "had", "at",
            "which", "their", "they", "we", "you"
        };

        Set<String> ignoredWords = new HashSet<>(
                Arrays.asList(stopWords));

        // Calculate word frequency
        for (String word : extractedText.toLowerCase()
                .replaceAll("[^a-zA-Z ]", " ")
                .split("\\s+")) {

            if (word.length() > 3 &&
                    !ignoredWords.contains(word)) {

                wordFrequency.put(
                        word,
                        wordFrequency.getOrDefault(word, 0) + 1
                );
            }
        }

        // Score sentences
        Map<String, Integer> sentenceScores = new HashMap<>();

        for (String sentence : sentences) {

            int score = 0;

            String[] words = sentence.toLowerCase()
                    .replaceAll("[^a-zA-Z ]", " ")
                    .split("\\s+");

            for (String word : words) {
                score += wordFrequency.getOrDefault(word, 0);
            }

            sentenceScores.put(sentence, score);
        }

        // Select important sentences
        List<String> importantPoints = sentences.stream()
                .sorted((a, b) ->
                        Integer.compare(
                                sentenceScores.get(b),
                                sentenceScores.get(a)))
                .limit(Math.min(5, sentences.size()))
                .toList();

        String summary = importantPoints.stream()
                .collect(Collectors.joining(" "));

        // Extract keywords
        List<String> keywords = wordFrequency.entrySet()
                .stream()
                .sorted(Map.Entry.<String, Integer>
                        comparingByValue().reversed())
                .limit(10)
                .map(Map.Entry::getKey)
                .toList();

        return new SummaryResponse(
                pdf.getId(),
                pdf.getTitle(),
                summary,
                importantPoints,
                keywords
        );
    }
}