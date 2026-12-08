package com.pdfmanager.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.pdfmanager.entity.Highlight;

public interface HighlightRepository
        extends JpaRepository<Highlight, Long> {

    List<Highlight> findByDocument_IdOrderByCreatedAtDesc(
            Long documentId);

    Optional<Highlight> findByIdAndDocument_Id(
            Long id, Long documentId);
}