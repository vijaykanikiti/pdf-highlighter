package com.pdfmanager.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.pdfmanager.entity.PdfDocument;

public interface PdfDocumentRepository
        extends JpaRepository<PdfDocument, Long> {

    List<PdfDocument> findByUser_IdOrderByUploadedAtDesc(Long userId);

    java.util.Optional<PdfDocument> findByIdAndUser_Id(
            Long id, Long userId);
}