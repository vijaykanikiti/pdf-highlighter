import { openDB } from "idb";

// Database name and version used for storing PDF-related data.
const DB_NAME = "PDFManagerDB";
const DB_VERSION = 3;

// Object store names used to organize PDFs, highlights, and notes.
const DOCUMENT_STORE = "documents";
const HIGHLIGHT_STORE = "highlights";
const NOTE_STORE = "notes";

// Open the IndexedDB database and create required object stores if they do not exist.
const dbPromise = openDB(DB_NAME, DB_VERSION, {
  upgrade(db) {
    // Create the documents store with an auto-incrementing ID.
    if (!db.objectStoreNames.contains(DOCUMENT_STORE)) {
      db.createObjectStore(DOCUMENT_STORE, {
        keyPath: "id",
        autoIncrement: true,
      });
    }

    // Create the highlights store with an auto-incrementing ID.
    if (!db.objectStoreNames.contains(HIGHLIGHT_STORE)) {
      db.createObjectStore(HIGHLIGHT_STORE, {
        keyPath: "id",
        autoIncrement: true,
      });
    }

    // Create the notes store with an auto-incrementing ID.
    if (!db.objectStoreNames.contains(NOTE_STORE)) {
      db.createObjectStore(NOTE_STORE, {
        keyPath: "id",
        autoIncrement: true,
      });
    }
  },
});

// Save an uploaded PDF file and its basic details in IndexedDB.
export async function savePDF(file) {
  const db = await dbPromise;

  return db.add(DOCUMENT_STORE, {
    name: file.name,
    size: file.size,
    type: file.type,
    file,
    uploadDate: new Date().toISOString(),
  });
}

// Retrieve all PDF documents stored in the database.
export async function getAllPDFs() {
  const db = await dbPromise;
  return db.getAll(DOCUMENT_STORE);
}

// Retrieve a specific PDF document using its ID.
export async function getPDFById(id) {
  const db = await dbPromise;
  return db.get(DOCUMENT_STORE, Number(id));
}

// Delete a PDF document along with all its associated highlights and notes.
export async function deletePDF(id) {
  const db = await dbPromise;

  // Start a read-write transaction across all three object stores.
  const tx = db.transaction(
    [DOCUMENT_STORE, HIGHLIGHT_STORE, NOTE_STORE],
    "readwrite"
  );

  // Delete the selected PDF document.
  await tx.objectStore(DOCUMENT_STORE).delete(Number(id));

  // Retrieve all highlights and notes to identify records linked to this PDF.
  const highlights = await tx.objectStore(HIGHLIGHT_STORE).getAll();
  const notes = await tx.objectStore(NOTE_STORE).getAll();

  // Delete highlights associated with the selected document.
  for (const item of highlights) {
    if (item.documentId === Number(id)) {
      await tx.objectStore(HIGHLIGHT_STORE).delete(item.id);
    }
  }

  // Delete notes associated with the selected document.
  for (const item of notes) {
    if (item.documentId === Number(id)) {
      await tx.objectStore(NOTE_STORE).delete(item.id);
    }
  }

  // Complete the transaction after all deletion operations finish.
  await tx.done;
}

// Save a new text highlight associated with a PDF document.
export async function saveHighlight(highlight) {
  const db = await dbPromise;

  return db.add(HIGHLIGHT_STORE, {
    ...highlight,
    documentId: Number(highlight.documentId),
    createdAt: new Date().toISOString(),
  });
}

// Retrieve all highlights belonging to a specific PDF document.
export async function getHighlightsByDocument(documentId) {
  const db = await dbPromise;
  const highlights = await db.getAll(HIGHLIGHT_STORE);

  // Filter highlights using the associated document ID.
  return highlights.filter(
    (item) => item.documentId === Number(documentId)
  );
}

// Delete a specific highlight using its ID.
export async function deleteHighlight(id) {
  const db = await dbPromise;
  return db.delete(HIGHLIGHT_STORE, Number(id));
}

// Save a new note associated with a PDF document.
export async function saveNote(note) {
  const db = await dbPromise;

  return db.add(NOTE_STORE, {
    ...note,
    documentId: Number(note.documentId),
    createdAt: new Date().toISOString(),
  });
}

// Retrieve all notes belonging to a specific PDF document.
export async function getNotesByDocument(documentId) {
  const db = await dbPromise;
  const notes = await db.getAll(NOTE_STORE);

  // Filter notes using the associated document ID.
  return notes.filter(
    (item) => item.documentId === Number(documentId)
  );
}

// Retrieve all notes stored in the database.
export async function getAllNotes() {
  const db = await dbPromise;
  return db.getAll(NOTE_STORE);
}

// Delete a specific note using its ID.
export async function deleteNote(id) {
  const db = await dbPromise;
  return db.delete(NOTE_STORE, Number(id));
}