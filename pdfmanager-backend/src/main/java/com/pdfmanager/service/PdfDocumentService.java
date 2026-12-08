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

@Service
public class PdfDocumentService {

    private final PdfDocumentRepository documentRepository;
    private final UserRepository userRepository;

    @Value("${file.upload-dir}")
    private String uploadDir;

    public PdfDocumentService(
            PdfDocumentRepository documentRepository,
            UserRepository userRepository) {

        this.documentRepository = documentRepository;
        this.userRepository = userRepository;
    }

    // Upload PDF
    public PdfDocumentResponse uploadPDF(
            Long userId,
            MultipartFile file) throws IOException {

        if (file == null || file.isEmpty()) {
            throw new RuntimeException("Please select a PDF file");
        }

        String originalName = file.getOriginalFilename();

        if (originalName == null ||
                !originalName.toLowerCase().endsWith(".pdf")) {
            throw new RuntimeException("Only PDF files are allowed");
        }

        if (file.getContentType() != null &&
                !file.getContentType().equalsIgnoreCase("application/pdf")
                && !file.getContentType().equalsIgnoreCase("application/octet-stream")) {
            throw new RuntimeException("Invalid PDF content type");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        Path uploadPath = Paths.get(uploadDir)
                .toAbsolutePath().normalize();

        Files.createDirectories(uploadPath);

        String storedFileName =
                java.util.UUID.randomUUID().toString() + ".pdf";

        Path destination =
                uploadPath.resolve(storedFileName).normalize();

        if (!destination.startsWith(uploadPath)) {
            throw new RuntimeException("Invalid file path");
        }

        Files.copy(file.getInputStream(), destination);

        PdfDocument document = new PdfDocument();

        document.setTitle(originalName);
        document.setOriginalFileName(originalName);
        document.setStoredFileName(storedFileName);
        document.setFilePath(destination.toString());
        document.setContentType("application/pdf");
        document.setFileSize(file.getSize());
        document.setUser(user);

        PdfDocument savedDocument =
                documentRepository.save(document);

        return new PdfDocumentResponse(savedDocument);
    }

    // Get all PDFs belonging to a user
    public List<PdfDocumentResponse> getUserDocuments(Long userId) {

        if (!userRepository.existsById(userId)) {
            throw new RuntimeException("User not found");
        }

        return documentRepository
                .findByUser_IdOrderByUploadedAtDesc(userId)
                .stream()
                .map(PdfDocumentResponse::new)
                .toList();
    }

    // Get PDF details
    public PdfDocumentResponse getDocumentById(Long id) {

        PdfDocument document = documentRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Document not found"));

        return new PdfDocumentResponse(document);
    }

    // Get PDF file
    public Resource getPDFFile(Long id) throws IOException {

        PdfDocument document = documentRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Document not found"));

        Path filePath = Paths.get(document.getFilePath())
                .toAbsolutePath().normalize();

        Path uploadPath = Paths.get(uploadDir)
                .toAbsolutePath().normalize();

        if (!filePath.startsWith(uploadPath)) {
            throw new RuntimeException("Invalid file location");
        }

        Resource resource = new UrlResource(filePath.toUri());

        if (!resource.exists() || !resource.isReadable()) {
            throw new RuntimeException("PDF file not found");
        }

        return resource;
    }

    // Delete PDF
    public void deleteDocument(Long id) throws IOException {

        PdfDocument document = documentRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Document not found"));

        Path filePath = Paths.get(document.getFilePath())
                .toAbsolutePath().normalize();

        Path uploadPath = Paths.get(uploadDir)
                .toAbsolutePath().normalize();

        if (!filePath.startsWith(uploadPath)) {
            throw new RuntimeException("Invalid file location");
        }

        documentRepository.delete(document);

        Files.deleteIfExists(filePath);
    }
}