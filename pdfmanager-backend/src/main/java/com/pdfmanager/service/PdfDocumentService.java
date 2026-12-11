package com.pdfmanager.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.pdfmanager.dto.PdfDocumentResponse;
import com.pdfmanager.entity.PdfDocument;
import com.pdfmanager.entity.User;
import com.pdfmanager.repository.PdfDocumentRepository;
import com.pdfmanager.repository.UserRepository;

/**
 * Service class responsible for managing PDF document operations.
 * Handles PDF validation, file storage, retrieval, and deletion.
 */
@Service
public class PdfDocumentService {

    // Repository used to perform PDF document database operations.
    private final PdfDocumentRepository documentRepository;

    // Repository used to retrieve and verify user records.
    private final UserRepository userRepository;

    // Reads the PDF upload directory from the application configuration.
    @Value("${file.upload-dir}")
    private String uploadDir;

    /**
     * Initializes the service with the required repository dependencies.
     *
     * @param documentRepository Repository for PDF document operations.
     * @param userRepository Repository for user operations.
     */
    public PdfDocumentService(
            PdfDocumentRepository documentRepository,
            UserRepository userRepository) {

        this.documentRepository = documentRepository;
        this.userRepository = userRepository;
    }

    /**
     * Uploads a PDF file, stores it on the server, and saves its metadata.
     *
     * @param userId ID of the user uploading the PDF.
     * @param file PDF file received from the frontend.
     * @return Response DTO containing the saved document information.
     * @throws IOException If an error occurs while storing the file.
     */
    public PdfDocumentResponse uploadPDF(
            Long userId,
            MultipartFile file) throws IOException {

        // Reject the request if no file is provided or the file is empty.
        if (file == null || file.isEmpty()) {
            throw new RuntimeException("Please select a PDF file");
        }

        // Retrieve the original filename of the uploaded document.
        String originalName = file.getOriginalFilename();

        // Validate that the uploaded file has a PDF extension.
        if (originalName == null ||
                !originalName.toLowerCase().endsWith(".pdf")) {
            throw new RuntimeException("Only PDF files are allowed");
        }

        // Validate the MIME type when the browser provides a content type.
        if (file.getContentType() != null &&
                !file.getContentType().equalsIgnoreCase("application/pdf")
                && !file.getContentType().equalsIgnoreCase("application/octet-stream")) {
            throw new RuntimeException("Invalid PDF content type");
        }

        // Find the user who is uploading the document.
        // Stop the operation if the user does not exist.
        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        // Convert the configured upload directory into a normalized absolute path.
        Path uploadPath = Paths.get(uploadDir)
                .toAbsolutePath().normalize();

        // Create the upload directory if it does not already exist.
        Files.createDirectories(uploadPath);

        // Generate a unique filename to avoid overwriting existing PDF files.
        String storedFileName =
                java.util.UUID.randomUUID().toString() + ".pdf";

        // Build the destination path for the uploaded PDF.
        Path destination =
                uploadPath.resolve(storedFileName).normalize();

        // Ensure that the destination remains inside the configured upload directory.
        if (!destination.startsWith(uploadPath)) {
            throw new RuntimeException("Invalid file path");
        }

        // Copy the uploaded file from the request into the server's storage directory.
        Files.copy(file.getInputStream(), destination);

        // Create a document entity to store the PDF metadata.
        PdfDocument document = new PdfDocument();

        // Set the original filename as the document title.
        document.setTitle(originalName);

        // Store the original filename for display purposes.
        document.setOriginalFileName(originalName);

        // Store the generated filename used on the server.
        document.setStoredFileName(storedFileName);

        // Store the complete path of the saved PDF file.
        document.setFilePath(destination.toString());

        // Set the document content type.
        document.setContentType("application/pdf");

        // Store the uploaded file size in bytes.
        document.setFileSize(file.getSize());

        // Associate the uploaded document with its owner.
        document.setUser(user);

        // Save the document metadata in the database.
        PdfDocument savedDocument =
                documentRepository.save(document);

        // Convert the saved entity into a response DTO for the frontend.
        return new PdfDocumentResponse(savedDocument);
    }

    /**
     * Retrieves all PDF documents belonging to a specific user.
     *
     * @param userId ID of the user whose documents are requested.
     * @return List of PDF document response objects.
     */
    public List<PdfDocumentResponse> getUserDocuments(Long userId) {

        // Verify that the requested user exists in the database.
        if (!userRepository.existsById(userId)) {
            throw new RuntimeException("User not found");
        }

        // Retrieve the user's documents in descending upload-date order.
        // Convert each document entity into a response DTO.
        return documentRepository
                .findByUser_IdOrderByUploadedAtDesc(userId)
                .stream()
                .map(PdfDocumentResponse::new)
                .toList();
    }

    /**
     * Retrieves the metadata of a PDF document using its ID.
     *
     * @param id Unique ID of the requested document.
     * @return PDF document details as a response DTO.
     */
    public PdfDocumentResponse getDocumentById(Long id) {

        // Find the document or throw an exception if it does not exist.
        PdfDocument document = documentRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Document not found"));

        // Convert the document entity into a response DTO.
        return new PdfDocumentResponse(document);
    }

    /**
     * Retrieves a stored PDF file as a Spring Resource.
     *
     * @param id Unique ID of the requested PDF document.
     * @return Resource representing the stored PDF file.
     * @throws IOException If the file cannot be accessed.
     */
    public Resource getPDFFile(Long id) throws IOException {

        // Retrieve the document metadata from the database.
        PdfDocument document = documentRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Document not found"));

        // Resolve and normalize the stored PDF file path.
        Path filePath = Paths.get(document.getFilePath())
                .toAbsolutePath().normalize();

        // Resolve the configured upload directory for path validation.
        Path uploadPath = Paths.get(uploadDir)
                .toAbsolutePath().normalize();

        // Prevent access to files outside the configured upload directory.
        if (!filePath.startsWith(uploadPath)) {
            throw new RuntimeException("Invalid file location");
        }

        // Create a resource reference to the stored PDF file.
        Resource resource = new UrlResource(filePath.toUri());

        // Check whether the file exists and can be read.
        if (!resource.exists() || !resource.isReadable()) {
            throw new RuntimeException("PDF file not found");
        }

        // Return the PDF resource to the calling controller.
        return resource;
    }

    /**
     * Deletes a PDF document and its associated physical file.
     *
     * @param id Unique ID of the document to delete.
     * @throws IOException If an error occurs while deleting the file.
     */
    public void deleteDocument(Long id) throws IOException {

        // Find the document that needs to be deleted.
        PdfDocument document = documentRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Document not found"));

        // Resolve and normalize the stored PDF file path.
        Path filePath = Paths.get(document.getFilePath())
                .toAbsolutePath().normalize();

        // Resolve the configured upload directory.
        Path uploadPath = Paths.get(uploadDir)
                .toAbsolutePath().normalize();

        // Ensure that the file being deleted belongs to the upload directory.
        if (!filePath.startsWith(uploadPath)) {
            throw new RuntimeException("Invalid file location");
        }

        // Delete the document metadata from the database.
        documentRepository.delete(document);

        // Delete the physical PDF file if it exists.
        Files.deleteIfExists(filePath);
    }
}