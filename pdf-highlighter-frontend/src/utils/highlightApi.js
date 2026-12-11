import API_BASE_URL from "./api";

// Retrieve all highlights associated with a specific PDF document.
export const getHighlights = async (documentId) => {

  // Send a GET request to the backend to fetch document highlights.
  const response = await fetch(
    `${API_BASE_URL}/highlights/document/${documentId}`
  );

  // Throw an error if the backend request is unsuccessful.
  if (!response.ok) {
    throw new Error("Failed to load highlights");
  }

  // Convert the JSON response into JavaScript data.
  return await response.json();
};

// Create and save a new highlight for a PDF document.
export const createHighlight = async (highlight) => {

  // Send a POST request with the highlight details in JSON format.
  const response = await fetch(`${API_BASE_URL}/highlights`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },

    // Convert the highlight object into the format expected by the backend.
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

  // Read the backend error response if saving fails.
  if (!response.ok) {
    const error = await response.text();
    throw new Error(error || "Failed to save highlight");
  }

  // Return the newly created highlight from the backend.
  return await response.json();
};

// Update the color of an existing highlight.
export const updateHighlightColor = async (id, color) => {

  // Send a PUT request with the highlight ID and updated color.
  // encodeURIComponent safely formats the color for the URL query parameter.
  const response = await fetch(
    `${API_BASE_URL}/highlights/${id}/color?color=${encodeURIComponent(color)}`,
    {
      method: "PUT",
    }
  );

  // Handle unsuccessful color update requests.
  if (!response.ok) {
    throw new Error("Failed to update highlight color");
  }

  // Return the updated highlight details.
  return await response.json();
};

// Delete an existing highlight using its ID.
export const deleteHighlight = async (id) => {

  // Send a DELETE request to the backend.
  const response = await fetch(`${API_BASE_URL}/highlights/${id}`, {
    method: "DELETE",
  });

  // Throw an error if the highlight could not be deleted.
  if (!response.ok) {
    throw new Error("Failed to delete highlight");
  }

  // Return true to indicate that the deletion request succeeded.
  return true;
};