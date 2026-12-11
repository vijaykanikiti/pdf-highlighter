package com.pdfmanager.service;

// Import File to access PDF files stored on the system
import java.io.File;

// Import IOException to handle PDF file reading errors
import java.io.IOException;

// Import utility classes for lists, maps, sets, and other operations
import java.util.*;

// Import Collectors to combine summary sentences into a single string
import java.util.stream.Collectors;

// Import PDFBox classes to load PDF documents and extract text
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;

// Import Service annotation to register this class as a Spring service
import org.springframework.stereotype.Service;

// Import DTO class to return the generated PDF summary
import com.pdfmanager.dto.SummaryResponse;

// Import PDF document entity
import com.pdfmanager.entity.PdfDocument;

// Import repository to retrieve PDF document details from the database
import com.pdfmanager.repository.PdfDocumentRepository;

// Marks this class as a Spring service component
// Contains business logic for generating PDF summaries
@Service
public class SummaryService {

    // Repository used to retrieve PDF document details
    private final PdfDocumentRepository documentRepository;

    // Constructor injection to initialize the PDF document repository
    public SummaryService(PdfDocumentRepository documentRepository) {
        this.documentRepository = documentRepository;
    }

    // Generate a summary for a specific PDF document
    public SummaryResponse generateSummary(Long documentId)
            throws IOException {

        // Retrieve the PDF document from the database using its ID
        // Throws an exception if the document does not exist
        PdfDocument pdf = documentRepository.findById(documentId)
                .orElseThrow(() ->
                        new RuntimeException("PDF document not found"));

        // Create a File object using the stored PDF file path
        File file = new File(pdf.getFilePath());

        // Check whether the PDF file exists and is a valid file
        if (!file.exists() || !file.isFile()) {
            throw new RuntimeException("PDF file not found");
        }

        // Variable to store the text extracted from the PDF
        String extractedText;

        // Load the PDF document using PDFBox
        // Try-with-resources automatically closes the PDF after processing
        try (PDDocument document = Loader.loadPDF(file)) {

            // Create PDFTextStripper to extract readable text from the PDF
            PDFTextStripper stripper = new PDFTextStripper();

            // Extract all text content from the PDF document
            extractedText = stripper.getText(document);
        }

        // Check whether the extracted PDF text is empty or null
        if (extractedText == null ||
                extractedText.trim().isEmpty()) {

            // Stop summary generation if no readable text is available
            throw new RuntimeException(
                    "No readable text found in this PDF");
        }

        // Split the extracted text into individual sentences
        // Replace multiple spaces and line breaks with a single space
        // Keep sentence boundaries using punctuation marks
        // Remove unnecessary spaces from each sentence
        // Ignore sentences containing 30 or fewer characters
        List<String> sentences = Arrays.stream(
                extractedText.replaceAll("\\s+", " ")
                        .split("(?<=[.!?])\\s+"))
                .map(String::trim)
                .filter(s -> s.length() > 30)
                .toList();

        // Check whether any valid sentences were extracted
        if (sentences.isEmpty()) {
            throw new RuntimeException(
                    "Not enough text to generate a summary");
        }

        // Map used to store each word and its frequency count
        Map<String, Integer> wordFrequency = new HashMap<>();

        // Common English words that should be ignored during keyword analysis
        // These words usually provide less useful information
        String[] stopWords = {
            "the", "is", "are", "was", "were", "a", "an",
            "and", "or", "of", "to", "in", "on", "for",
            "with", "this", "that", "it", "as", "by",
            "from", "be", "has", "have", "had", "at",
            "which", "their", "they", "we", "you"
        };

        // Convert the stop words array into a HashSet
        // A Set helps check whether a word should be ignored
        Set<String> ignoredWords = new HashSet<>(
                Arrays.asList(stopWords));

        // Calculate word frequency
        // Convert extracted text into lowercase
        // Remove numbers and special characters
        // Split the text into individual words
        for (String word : extractedText.toLowerCase()
                .replaceAll("[^a-zA-Z ]", " ")
                .split("\\s+")) {

            // Consider words containing more than 3 characters
            // Ignore common English stop words
            if (word.length() > 3 &&
                    !ignoredWords.contains(word)) {

                // Increase the frequency count of the current word
                // Initialize the count to 0 if the word appears for the first time
                wordFrequency.put(
                        word,
                        wordFrequency.getOrDefault(word, 0) + 1
                );
            }
        }

        // Score sentences based on the frequency of their words
        // Sentences containing frequently occurring words receive higher scores
        Map<String, Integer> sentenceScores = new HashMap<>();

        // Process each extracted sentence to calculate its importance score
        for (String sentence : sentences) {

            // Initialize the current sentence score to zero
            int score = 0;

            // Convert the sentence into lowercase
            // Remove special characters and split it into individual words
            String[] words = sentence.toLowerCase()
                    .replaceAll("[^a-zA-Z ]", " ")
                    .split("\\s+");

            // Calculate the sentence score using word frequency values
            for (String word : words) {
                score += wordFrequency.getOrDefault(word, 0);
            }

            // Store the calculated score for the current sentence
            sentenceScores.put(sentence, score);
        }

        // Select important sentences based on their calculated scores
        // Sort sentences from highest score to lowest score
        // Select a maximum of 5 important sentences
        List<String> importantPoints = sentences.stream()
                .sorted((a, b) ->
                        Integer.compare(
                                sentenceScores.get(b),
                                sentenceScores.get(a)))
                .limit(Math.min(5, sentences.size()))
                .toList();

        // Combine the selected important sentences into one summary
        // Separate each sentence with a space
        String summary = importantPoints.stream()
                .collect(Collectors.joining(" "));

        // Extract important keywords from the PDF text
        // Sort words based on their frequency in descending order
        // Select the top 10 frequently occurring words
        // Collect the selected words into a List
        List<String> keywords = wordFrequency.entrySet()
                .stream()
                .sorted(Map.Entry.<String, Integer>
                        comparingByValue().reversed())
                .limit(10)
                .map(Map.Entry::getKey)
                .toList();

        // Create and return the SummaryResponse object
        // Include PDF ID, title, generated summary, important points, and keywords
        return new SummaryResponse(
                pdf.getId(),
                pdf.getTitle(),
                summary,
                importantPoints,
                keywords
        );
    }
}