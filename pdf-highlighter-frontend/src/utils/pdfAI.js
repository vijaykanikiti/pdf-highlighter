import { pdfjs } from "react-pdf";

// Extract readable text from every page of the uploaded PDF document.
export async function extractPDFText(file) {

  // Convert the uploaded PDF file into an ArrayBuffer for PDF.js.
  const arrayBuffer = await file.arrayBuffer();

  // Load the PDF document using the PDF.js library.
  const pdf = await pdfjs.getDocument({
    data: arrayBuffer,
  }).promise;

  // Store the extracted text from all PDF pages.
  let fullText = "";

  // Loop through every page in the PDF document.
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {

    // Retrieve the current PDF page.
    const page = await pdf.getPage(pageNumber);

    // Extract the text content available on the current page.
    const textContent = await page.getTextContent();

    // Combine individual text items into a single page text string.
    const pageText = textContent.items
      .map((item) => item.str)
      .join(" ");

    // Append the extracted page text to the complete document text.
    fullText += `\n${pageText}`;
  }

  // Return the complete extracted text from the PDF.
  return fullText;
}

// Split the extracted PDF text into individual sentences.
function getSentences(text) {

  // Normalize whitespace, split at sentence-ending punctuation,
  // remove extra spaces, and ignore very short sentences.
  return text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 30);
}

// List of common English words excluded from keyword detection.
// These words usually provide less useful information for analysis.
const stopWords = [
  "the", "is", "are", "was", "were", "a", "an",
  "and", "or", "but", "in", "on", "at", "to",
  "of", "for", "with", "by", "from", "as",
  "this", "that", "these", "those", "it", "its",
  "be", "been", "being", "has", "have", "had",
  "will", "would", "can", "could", "should",
  "may", "might", "must", "do", "does", "did",
  "not", "no", "yes", "we", "you", "they",
  "he", "she", "his", "her", "their", "our",
];

// Identify the most frequently occurring meaningful keywords in the PDF text.
export function detectKeywords(text) {

  // Convert text to lowercase and extract alphabetic words
  // containing at least four characters.
  const words = text
    .toLowerCase()
    .match(/\b[a-z]{4,}\b/g) || [];

  // Store the number of occurrences of each keyword.
  const frequency = {};

  // Count each word while excluding common stop words.
  words.forEach((word) => {
    if (!stopWords.includes(word)) {
      frequency[word] = (frequency[word] || 0) + 1;
    }
  });

  // Sort keywords by frequency, select the top 10,
  // and convert them into objects containing word and count.
  return Object.entries(frequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([word, count]) => ({
      word,
      count,
    }));
}

// Identify important sentences based on the detected keywords.
export function detectImportantInformation(text) {

  // Divide the PDF text into individual sentences.
  const sentences = getSentences(text);

  // Find the most frequently occurring keywords.
  const keywords = detectKeywords(text);

  // Extract only the keyword strings for sentence comparison.
  const importantWords = keywords.map((item) => item.word);

  // Calculate an importance score for each sentence.
  return sentences
    .map((sentence) => {

      // Extract words from the current sentence.
      const words = sentence.toLowerCase().match(/\b[a-z]{4,}\b/g) || [];

      // Count how many detected important keywords appear in the sentence.
      const score = words.filter((word) =>
        importantWords.includes(word)
      ).length;

      return {
        sentence,
        score,
      };
    })

    // Keep sentences containing at least one important keyword.
    .filter((item) => item.score > 0)

    // Display sentences with higher importance scores first.
    .sort((a, b) => b.score - a.score)

    // Return the top 10 important sentences.
    .slice(0, 10);
}

// Generate a simplified extractive summary using important PDF sentences.
// This method selects existing sentences rather than generating new text.
export function generateSummary(text) {

  // Split the document text into individual sentences.
  const sentences = getSentences(text);

  // Detect frequently occurring keywords in the document.
  const keywords = detectKeywords(text);

  // Extract the important keyword strings.
  const importantWords = keywords.map((item) => item.word);

  // Assign an importance score to every sentence.
  const rankedSentences = sentences
    .map((sentence, index) => {

      // Extract words from the current sentence.
      const words = sentence.toLowerCase().match(/\b[a-z]{4,}\b/g) || [];

      // Calculate the score based on matching important keywords.
      const score = words.filter((word) =>
        importantWords.includes(word)
      ).length;

      return {
        sentence,
        index,
        score,
      };
    })

    // Rank sentences from highest to lowest importance score.
    .sort((a, b) => b.score - a.score);

  // Select the top five sentences, restore their original document order,
  // and return only the sentence text.
  return rankedSentences
    .slice(0, 5)
    .sort((a, b) => a.index - b.index)
    .map((item) => item.sentence);
}