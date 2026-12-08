package com.pdfmanager.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.pdfmanager.dto.NoteRequest;
import com.pdfmanager.dto.NoteResponse;
import com.pdfmanager.entity.Note;
import com.pdfmanager.entity.PdfDocument;
import com.pdfmanager.repository.NoteRepository;
import com.pdfmanager.repository.PdfDocumentRepository;

@Service
public class NoteService {

    private final NoteRepository noteRepository;

    private final PdfDocumentRepository documentRepository;

    public NoteService(
            NoteRepository noteRepository,
            PdfDocumentRepository documentRepository) {

        this.noteRepository = noteRepository;
        this.documentRepository = documentRepository;
    }

    // Create note
    public NoteResponse createNote(NoteRequest request) {

        if (request.getDocumentId() == null) {
            throw new RuntimeException("Document ID is required");
        }

        if (request.getContent() == null ||
                request.getContent().trim().isEmpty()) {
            throw new RuntimeException("Note content is required");
        }

        if (request.getPageNumber() != null &&
                request.getPageNumber() < 1) {
            throw new RuntimeException("Invalid page number");
        }

        PdfDocument document = documentRepository
                .findById(request.getDocumentId())
                .orElseThrow(() ->
                        new RuntimeException("Document not found"));

        Note note = new Note();

        note.setContent(request.getContent().trim());
        note.setSelectedText(request.getSelectedText());
        note.setPageNumber(request.getPageNumber());
        note.setDocument(document);

        Note savedNote = noteRepository.save(note);

        return new NoteResponse(savedNote);
    }

    // Get notes by document
    public List<NoteResponse> getNotesByDocument(Long documentId) {

        if (!documentRepository.existsById(documentId)) {
            throw new RuntimeException("Document not found");
        }

        return noteRepository
                .findByDocument_IdOrderByCreatedAtDesc(documentId)
                .stream()
                .map(NoteResponse::new)
                .toList();
    }

    // Update note
    public NoteResponse updateNote(Long id, NoteRequest request) {

        Note note = noteRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Note not found"));

        if (request.getContent() == null ||
                request.getContent().trim().isEmpty()) {
            throw new RuntimeException("Note content is required");
        }

        note.setContent(request.getContent().trim());

        if (request.getSelectedText() != null) {
            note.setSelectedText(request.getSelectedText());
        }

        if (request.getPageNumber() != null) {

            if (request.getPageNumber() < 1) {
                throw new RuntimeException("Invalid page number");
            }

            note.setPageNumber(request.getPageNumber());
        }

        Note updatedNote = noteRepository.save(note);

        return new NoteResponse(updatedNote);
    }

    // Delete note
    public void deleteNote(Long id) {

        Note note = noteRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Note not found"));

        noteRepository.delete(note);
    }
}