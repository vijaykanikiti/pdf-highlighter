import API_BASE_URL from "./api";

// Create and save a new note for a PDF document.
export const createNote = async (note) => {

  // Send a POST request to the backend with the note details.
  const response = await fetch(`${API_BASE_URL}/notes`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },

    // Convert the note information into the JSON format expected by the backend.
    body: JSON.stringify({
      documentId: Number(note.documentId),
      content: note.content,
      selectedText: note.selectedText,
      pageNumber: Number(note.pageNumber),
    }),
  });

  // Read and display the backend error if the note cannot be saved.
  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || "Failed to save note");
  }

  // Return the newly created note from the backend.
  return await response.json();
};

// Retrieve all notes associated with a specific PDF document.
export const getNotesByDocument = async (documentId) => {

  // Send a GET request using the document ID.
  const response = await fetch(
    `${API_BASE_URL}/notes/document/${documentId}`
  );

  // Handle unsuccessful note retrieval.
  if (!response.ok) {
    throw new Error("Failed to load notes");
  }

  // Convert the JSON response into JavaScript data.
  return await response.json();
};

// Update the details of an existing note.
export const updateNote = async (id, note) => {

  // Send a PUT request with the note ID and updated note information.
  const response = await fetch(`${API_BASE_URL}/notes/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },

    // Convert the updated note object into JSON format.
    body: JSON.stringify(note),
  });

  // Throw an error if the backend cannot update the note.
  if (!response.ok) {
    throw new Error("Failed to update note");
  }

  // Return the updated note details.
  return await response.json();
};

// Delete an existing note using its ID.
export const deleteNote = async (id) => {

  // Send a DELETE request to the backend.
  const response = await fetch(`${API_BASE_URL}/notes/${id}`, {
    method: "DELETE",
  });

  // Handle unsuccessful note deletion.
  if (!response.ok) {
    throw new Error("Failed to delete note");
  }

  // Return true to indicate that the deletion request succeeded.
  return true;
};