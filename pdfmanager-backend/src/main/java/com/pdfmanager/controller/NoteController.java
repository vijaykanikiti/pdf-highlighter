package com.pdfmanager.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.pdfmanager.dto.NoteRequest;
import com.pdfmanager.dto.NoteResponse;
import com.pdfmanager.service.NoteService;

@RestController
@RequestMapping("/api/notes")
@CrossOrigin(origins = "http://localhost:5173")
public class NoteController {

    private final NoteService noteService;

    public NoteController(NoteService noteService) {
        this.noteService = noteService;
    }

    // Create note
    @PostMapping
    public ResponseEntity<?> createNote(
            @RequestBody NoteRequest request) {

        try {
            NoteResponse response =
                    noteService.createNote(request);

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(response);

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(e.getMessage());
        }
    }

    // Get notes by document
    @GetMapping("/document/{documentId}")
    public ResponseEntity<?> getNotes(
            @PathVariable Long documentId) {

        try {
            List<NoteResponse> notes =
                    noteService.getNotesByDocument(documentId);

            return ResponseEntity.ok(notes);

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());
        }
    }

    // Update note
    @PutMapping("/{id}")
    public ResponseEntity<?> updateNote(
            @PathVariable Long id,
            @RequestBody NoteRequest request) {

        try {
            NoteResponse response =
                    noteService.updateNote(id, request);

            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest()
                    .body(e.getMessage());
        }
    }

    // Delete note
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteNote(
            @PathVariable Long id) {

        try {
            noteService.deleteNote(id);

            return ResponseEntity.ok(
                    "Note deleted successfully");

        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());
        }
    }
}