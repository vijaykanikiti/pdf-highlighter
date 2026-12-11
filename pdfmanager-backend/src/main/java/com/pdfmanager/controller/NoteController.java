package com.pdfmanager.controller;

// Import List to store multiple note responses
import java.util.List;

// Import HTTP status codes and ResponseEntity to handle API responses
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

// Import Spring annotations for REST API development
import org.springframework.web.bind.annotation.*;

// Import DTO classes for receiving and returning note data
import com.pdfmanager.dto.NoteRequest;
import com.pdfmanager.dto.NoteResponse;

// Import service class containing note-related business logic
import com.pdfmanager.service.NoteService;

// Marks this class as a REST controller to handle HTTP requests
@RestController

// Defines the base URL for all note-related API endpoints
@RequestMapping("/api/notes")

// Allows the React frontend running on port 5173 to access these APIs
@CrossOrigin(origins = "http://localhost:5173")
public class NoteController {

    // Declare NoteService to handle note-related operations
    private final NoteService noteService;

    // Constructor injection to initialize the NoteService dependency
    public NoteController(NoteService noteService) {
        this.noteService = noteService;
    }

    // Create a new note
    // Handles POST requests to /api/notes
    @PostMapping
    public ResponseEntity<?> createNote(
            // Receives note details from the frontend request body
            @RequestBody NoteRequest request) {

        try {
            // Calls the service layer to create and save a new note
            NoteResponse response =
                    noteService.createNote(request);

            // Returns HTTP 201 (CREATED) with the saved note details
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(response);

        } catch (RuntimeException e) {
            // Returns HTTP 400 (BAD REQUEST) if an error occurs
            return ResponseEntity.badRequest()
                    .body(e.getMessage());
        }
    }

    // Get all notes associated with a specific PDF document
    // Handles GET requests to /api/notes/document/{documentId}
    @GetMapping("/document/{documentId}")
    public ResponseEntity<?> getNotes(
            // Extracts the PDF document ID from the URL
            @PathVariable Long documentId) {

        try {
            // Retrieves all notes belonging to the specified document
            List<NoteResponse> notes =
                    noteService.getNotesByDocument(documentId);

            // Returns HTTP 200 (OK) with the list of notes
            return ResponseEntity.ok(notes);

        } catch (RuntimeException e) {
            // Returns HTTP 404 (NOT FOUND) if an error occurs
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());
        }
    }

    // Update an existing note
    // Handles PUT requests to /api/notes/{id}
    @PutMapping("/{id}")
    public ResponseEntity<?> updateNote(
            // Extracts the note ID from the URL
            @PathVariable Long id,

            // Receives the updated note details from the request body
            @RequestBody NoteRequest request) {

        try {
            // Calls the service layer to update the existing note
            NoteResponse response =
                    noteService.updateNote(id, request);

            // Returns HTTP 200 (OK) with the updated note details
            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {
            // Returns HTTP 400 (BAD REQUEST) if the update fails
            return ResponseEntity.badRequest()
                    .body(e.getMessage());
        }
    }

    // Delete an existing note
    // Handles DELETE requests to /api/notes/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteNote(
            // Extracts the note ID from the URL
            @PathVariable Long id) {

        try {
            // Calls the service layer to delete the selected note
            noteService.deleteNote(id);

            // Returns HTTP 200 (OK) with a success message
            return ResponseEntity.ok(
                    "Note deleted successfully");

        } catch (RuntimeException e) {
            // Returns HTTP 404 (NOT FOUND) if the note does not exist
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());
        }
    }
}