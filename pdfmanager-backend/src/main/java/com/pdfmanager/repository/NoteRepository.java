package com.pdfmanager.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.pdfmanager.entity.Note;

public interface NoteRepository extends JpaRepository<Note, Long> {

    List<Note> findByDocument_IdOrderByCreatedAtDesc(Long documentId);
}