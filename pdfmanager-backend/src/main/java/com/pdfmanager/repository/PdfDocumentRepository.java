package com.pdfmanager.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.pdfmanager.entity.PdfDocument;

// Repository interface for performing database operations on PDF documents.
// JpaRepository provides built-in CRUD operations.
public interface PdfDocumentRepository
        extends JpaRepository<PdfDocument, Long> {

    // Retrieves all PDF documents belonging to a specific user.
    // Documents are returned in descending order of upload date (newest first).
    List<PdfDocument> findByUser_IdOrderByUploadedAtDesc(Long userId);

    // Finds a specific PDF document using its ID and the associated user's ID.
    // Returns an Optional to handle cases where no matching document is found.
    java.util.Optional<PdfDocument> findByIdAndUser_Id(
            Long id, Long userId);
}