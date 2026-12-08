import API_BASE_URL from "./api";

// Create a new note
export const createNote = async (note) => {
  const response = await fetch(`${API_BASE_URL}/notes`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      documentId: Number(note.documentId),
      content: note.content,
      selectedText: note.selectedText,
      pageNumber: Number(note.pageNumber),
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || "Failed to save note");
  }

  return await response.json();
};

// Get notes by PDF document ID
export const getNotesByDocument = async (documentId) => {
  const response = await fetch(
    `${API_BASE_URL}/notes/document/${documentId}`
  );

  if (!response.ok) {
    throw new Error("Failed to load notes");
  }

  return await response.json();
};

// Update an existing note
export const updateNote = async (id, note) => {
  const response = await fetch(`${API_BASE_URL}/notes/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(note),
  });

  if (!response.ok) {
    throw new Error("Failed to update note");
  }

  return await response.json();
};

// Delete a note
export const deleteNote = async (id) => {
  const response = await fetch(`${API_BASE_URL}/notes/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error("Failed to delete note");
  }

  return true;
};