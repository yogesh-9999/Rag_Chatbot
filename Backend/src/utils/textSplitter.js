/**
 * Recursively splits text using a hierarchy of separators to keep semantic units intact.
 */
export function chunkText(text, maxLength = 1000, overlap = 200) {
  // Ordered from most semantic (paragraphs) to least semantic (individual characters)
  const separators = ["\n\n", "\n", ". ", "? ", "! ", " ", ""];
  const chunks = [];

  function recursiveSplit(currentText) {
    // Base case: If text fits inside the max length, we're done
    if (currentText.length <= maxLength) {
      if (currentText.trim().length > 0) {
        chunks.push(currentText.trim());
      }
      return;
    }

    // Find the best separator that exists in the current string
    let separator = "";
    for (const sep of separators) {
      if (currentText.includes(sep)) {
        separator = sep;
        break;
      }
    }

    // Split the text by that separator
    const parts = currentText.split(separator);
    let currentChunk = "";

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      
      // Handle edge case where a single part itself is larger than maxLength
      if (part.length > maxLength) {
        if (currentChunk.trim()) {
          chunks.push(currentChunk.trim());
          currentChunk = "";
        }
        recursiveSplit(part); // Recursively break down the massive part
        continue;
      }

      // Check if adding this part exceeds our target size
      if ((currentChunk + separator + part).length > maxLength) {
        if (currentChunk.trim()) {
          chunks.push(currentChunk.trim());
        }
        
        // Start next chunk, incorporating overlap from the end of the previous chunk if possible
        const potentialOverlap = currentChunk.slice(-overlap);
        currentChunk = potentialOverlap + separator + part;
      } else {
        currentChunk = currentChunk ? currentChunk + separator + part : part;
      }
    }

    // Clean up any remaining text
    if (currentChunk.trim()) {
      chunks.push(currentChunk.trim());
    }
  }

  recursiveSplit(text);
  return chunks;
}