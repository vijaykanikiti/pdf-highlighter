import { pdfjs } from "react-pdf";

export async function extractPDFText(file) {
  const arrayBuffer = await file.arrayBuffer();

  const pdf = await pdfjs.getDocument({
    data: arrayBuffer,
  }).promise;

  let fullText = "";

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
    const page = await pdf.getPage(pageNumber);

    const textContent = await page.getTextContent();

    const pageText = textContent.items
      .map((item) => item.str)
      .join(" ");

    fullText += `\n${pageText}`;
  }

  return fullText;
}

// Split PDF text into sentences
function getSentences(text) {
  return text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 30);
}

// Remove common words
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

// Find important keywords
export function detectKeywords(text) {
  const words = text
    .toLowerCase()
    .match(/\b[a-z]{4,}\b/g) || [];

  const frequency = {};

  words.forEach((word) => {
    if (!stopWords.includes(word)) {
      frequency[word] = (frequency[word] || 0) + 1;
    }
  });

  return Object.entries(frequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([word, count]) => ({
      word,
      count,
    }));
}

// Detect important sentences
export function detectImportantInformation(text) {
  const sentences = getSentences(text);

  const keywords = detectKeywords(text);

  const importantWords = keywords.map((item) => item.word);

  return sentences
    .map((sentence) => {
      const words = sentence.toLowerCase().match(/\b[a-z]{4,}\b/g) || [];

      const score = words.filter((word) =>
        importantWords.includes(word)
      ).length;

      return {
        sentence,
        score,
      };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);
}

// Generate extractive summary
export function generateSummary(text) {
  const sentences = getSentences(text);

  const keywords = detectKeywords(text);

  const importantWords = keywords.map((item) => item.word);

  const rankedSentences = sentences
    .map((sentence, index) => {
      const words = sentence.toLowerCase().match(/\b[a-z]{4,}\b/g) || [];

      const score = words.filter((word) =>
        importantWords.includes(word)
      ).length;

      return {
        sentence,
        index,
        score,
      };
    })
    .sort((a, b) => b.score - a.score);

  return rankedSentences
    .slice(0, 5)
    .sort((a, b) => a.index - b.index)
    .map((item) => item.sentence);
}