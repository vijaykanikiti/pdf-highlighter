import { openDB } from "idb";

const DB_NAME = "PDFManagerDB";
const DB_VERSION = 3;

const DOCUMENT_STORE = "documents";
const HIGHLIGHT_STORE = "highlights";
const NOTE_STORE = "notes";

const dbPromise = openDB(DB_NAME, DB_VERSION, {
  upgrade(db) {
    if (!db.objectStoreNames.contains(DOCUMENT_STORE)) {
      db.createObjectStore(DOCUMENT_STORE, {
        keyPath: "id",
        autoIncrement: true,
      });
    }

    if (!db.objectStoreNames.contains(HIGHLIGHT_STORE)) {
      db.createObjectStore(HIGHLIGHT_STORE, {
        keyPath: "id",
        autoIncrement: true,
      });
    }

    if (!db.objectStoreNames.contains(NOTE_STORE)) {
      db.createObjectStore(NOTE_STORE, {
        keyPath: "id",
        autoIncrement: true,
      });
    }
  },
});

// Save PDF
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

// Get all PDFs
export async function getAllPDFs() {
  const db = await dbPromise;
  return db.getAll(DOCUMENT_STORE);
}

// Get PDF by ID
export async function getPDFById(id) {
  const db = await dbPromise;
  return db.get(DOCUMENT_STORE, Number(id));
}

// Delete PDF and its highlights and notes
export async function deletePDF(id) {
  const db = await dbPromise;

  const tx = db.transaction(
    [DOCUMENT_STORE, HIGHLIGHT_STORE, NOTE_STORE],
    "readwrite"
  );

  await tx.objectStore(DOCUMENT_STORE).delete(Number(id));

  const highlights = await tx.objectStore(HIGHLIGHT_STORE).getAll();
  const notes = await tx.objectStore(NOTE_STORE).getAll();

  for (const item of highlights) {
    if (item.documentId === Number(id)) {
      await tx.objectStore(HIGHLIGHT_STORE).delete(item.id);
    }
  }

  for (const item of notes) {
    if (item.documentId === Number(id)) {
      await tx.objectStore(NOTE_STORE).delete(item.id);
    }
  }

  await tx.done;
}

// Save highlight
export async function saveHighlight(highlight) {
  const db = await dbPromise;

  return db.add(HIGHLIGHT_STORE, {
    ...highlight,
    documentId: Number(highlight.documentId),
    createdAt: new Date().toISOString(),
  });
}

// Get highlights for a PDF
export async function getHighlightsByDocument(documentId) {
  const db = await dbPromise;
  const highlights = await db.getAll(HIGHLIGHT_STORE);

  return highlights.filter(
    (item) => item.documentId === Number(documentId)
  );
}

// Delete highlight
export async function deleteHighlight(id) {
  const db = await dbPromise;
  return db.delete(HIGHLIGHT_STORE, Number(id));
}

// Save note
export async function saveNote(note) {
  const db = await dbPromise;

  return db.add(NOTE_STORE, {
    ...note,
    documentId: Number(note.documentId),
    createdAt: new Date().toISOString(),
  });
}

// Get notes for a PDF
export async function getNotesByDocument(documentId) {
  const db = await dbPromise;
  const notes = await db.getAll(NOTE_STORE);

  return notes.filter(
    (item) => item.documentId === Number(documentId)
  );
}

// Get all notes
export async function getAllNotes() {
  const db = await dbPromise;
  return db.getAll(NOTE_STORE);
}

// Delete note
export async function deleteNote(id) {
  const db = await dbPromise;
  return db.delete(NOTE_STORE, Number(id));
}