import API_BASE_URL from "./api";

// Get highlights for a PDF document
export const getHighlights = async (documentId) => {
  const response = await fetch(
    `${API_BASE_URL}/highlights/document/${documentId}`
  );

  if (!response.ok) {
    throw new Error("Failed to load highlights");
  }

  return await response.json();
};

// Save a new highlight
export const createHighlight = async (highlight) => {
  const response = await fetch(`${API_BASE_URL}/highlights`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      documentId: Number(highlight.documentId),
      selectedText: highlight.text || highlight.selectedText,
      color: highlight.color || "#FFFF00",
      pageNumber: Number(highlight.pageNumber),
      startOffset: highlight.startOffset ?? null,
      endOffset: highlight.endOffset ?? null,
      rects: highlight.rects || [],
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || "Failed to save highlight");
  }

  return await response.json();
};

// Update highlight color
export const updateHighlightColor = async (id, color) => {
  const response = await fetch(
    `${API_BASE_URL}/highlights/${id}/color?color=${encodeURIComponent(color)}`,
    {
      method: "PUT",
    }
  );

  if (!response.ok) {
    throw new Error("Failed to update highlight color");
  }

  return await response.json();
};

// Delete a highlight
export const deleteHighlight = async (id) => {
  const response = await fetch(`${API_BASE_URL}/highlights/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error("Failed to delete highlight");
  }

  return true;
};