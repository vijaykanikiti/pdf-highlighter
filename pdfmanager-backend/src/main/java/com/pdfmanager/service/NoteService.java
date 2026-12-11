package com.pdfmanager.service;

// Import List to store multiple note responses
import java.util.List;

// Import Service annotation to register this class as a Spring service component
import org.springframework.stereotype.Service;

// Import DTO classes for receiving and returning note information
import com.pdfmanager.dto.NoteRequest;
import com.pdfmanager.dto.NoteResponse;

// Import entity classes representing database tables
import com.pdfmanager.entity.Note;
import com.pdfmanager.entity.PdfDocument;

// Import repositories to perform database operations
import com.pdfmanager.repository.NoteRepository;
import com.pdfmanager.repository.PdfDocumentRepository;

// Marks this class as a Spring service component
// Contains business logic for managing PDF notes
@Service
public class NoteService {

    // Repository used to perform CRUD operations on notes
    private final NoteRepository noteRepository;

    // Repository used to retrieve and check PDF documents
    private final PdfDocumentRepository documentRepository;

    // Constructor injection to initialize the required repositories
    public NoteService(
            NoteRepository noteRepository,
            PdfDocumentRepository documentRepository) {

        this.noteRepository = noteRepository;
        this.documentRepository = documentRepository;
    }

    // Create a new note for a PDF document
    public NoteResponse createNote(NoteRequest request) {

        // Check whether the document ID is provided
        if (request.getDocumentId() == null) {
            throw new RuntimeException("Document ID is required");
        }

        // Check whether the note content is null or empty
        if (request.getContent() == null ||
                request.getContent().trim().isEmpty()) {
            throw new RuntimeException("Note content is required");
        }

        // Validate the page number if it is provided
        // Page numbers must start from 1
        if (request.getPageNumber() != null &&
                request.getPageNumber() < 1) {
            throw new RuntimeException("Invalid page number");
        }

        // Retrieve the PDF document using its ID
        // Throws an exception if the document does not exist
        PdfDocument document = documentRepository
                .findById(request.getDocumentId())
                .orElseThrow(() ->
                        new RuntimeException("Document not found"));

        // Create a new Note entity object
        Note note = new Note();

        // Set the note content after removing unnecessary spaces
        note.setContent(request.getContent().trim());

        // Set the selected PDF text associated with the note
        note.setSelectedText(request.getSelectedText());

        // Set the PDF page number associated with the note
        note.setPageNumber(request.getPageNumber());

        // Associate the note with the corresponding PDF document
        note.setDocument(document);

        // Save the new note into the database
        Note savedNote = noteRepository.save(note);

        // Convert the saved Note entity into a response DTO
        return new NoteResponse(savedNote);
    }

    // Get all notes associated with a specific PDF document
    public List<NoteResponse> getNotesByDocument(Long documentId) {

        // Check whether the requested PDF document exists
        if (!documentRepository.existsById(documentId)) {
            throw new RuntimeException("Document not found");
        }

        // Retrieve notes belonging to the specified document
        // Sort notes by creation date in descending order
        // Convert each Note entity into a NoteResponse DTO
        return noteRepository
                .findByDocument_IdOrderByCreatedAtDesc(documentId)
                .stream()
                .map(NoteResponse::new)
                .toList();
    }

    // Update an existing note using its ID
    public NoteResponse updateNote(Long id, NoteRequest request) {

        // Find the existing note using its ID
        // Throws an exception if the note does not exist
        Note note = noteRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Note not found"));

        // Validate the updated note content
        // Content cannot be null or empty
        if (request.getContent() == null ||
                request.getContent().trim().isEmpty()) {
            throw new RuntimeException("Note content is required");
        }

        // Update the note content after removing unnecessary spaces
        note.setContent(request.getContent().trim());

        // Update the selected text only when a new value is provided
        if (request.getSelectedText() != null) {
            note.setSelectedText(request.getSelectedText());
        }

        // Update the page number only when a new value is provided
        if (request.getPageNumber() != null) {

            // Validate the updated page number
            if (request.getPageNumber() < 1) {
                throw new RuntimeException("Invalid page number");
            }

            // Set the new PDF page number
            note.setPageNumber(request.getPageNumber());
        }

        // Save the updated note into the database
        Note updatedNote = noteRepository.save(note);

        // Convert the updated Note entity into a response DTO
        return new NoteResponse(updatedNote);
    }

    // Delete an existing note using its ID
    public void deleteNote(Long id) {

        // Find the note in the database
        // Throws an exception if the note does not exist
        Note note = noteRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Note not found"));

        // Delete the selected note from the database
        noteRepository.delete(note);
    }
}