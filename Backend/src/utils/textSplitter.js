export function chunkText(text, maxLength = 1000, overlap = 200) {
  const separators = ["\n\n", "\n", ". ", "? ", "! ", " ", ""];
  const chunks = [];

  function recursiveSplit(currentText) {
    if (currentText.length <= maxLength) {
      if (currentText.trim().length > 0) {
        chunks.push(currentText.trim());
      }
      return;
    }

    let separator = "";
    for (const sep of separators) {
      if (currentText.includes(sep)) {
        separator = sep;
        break;
      }
    }

    const parts = currentText.split(separator);
    let currentChunk = "";

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];

      if (part.length > maxLength) {
        if (currentChunk.trim()) {
          chunks.push(currentChunk.trim());
          currentChunk = "";
        }
        recursiveSplit(part);
        continue;
      }

      if ((currentChunk + separator + part).length > maxLength) {
        if (currentChunk.trim()) {
          chunks.push(currentChunk.trim());
        }
        const potentialOverlap = currentChunk.slice(-overlap);
        currentChunk = potentialOverlap + separator + part;
      } else {
        currentChunk = currentChunk ? currentChunk + separator + part : part;
      }
    }

    if (currentChunk.trim()) {
      chunks.push(currentChunk.trim());
    }
  }

  recursiveSplit(text);
  return chunks;
}

/*
Summary:
This function splits text into chunks of a given max length while preserving semantic units.
It uses a hierarchy of separators (paragraphs → sentences → words → characters).
Overlap ensures context continuity between chunks.
Best practice for chunking in RAG:
- Use semantic-aware chunking (paragraphs/sentences first).
- Keep chunks between 500–1000 tokens for balance.
- Apply overlap (100–200 tokens) to maintain context.
For production RAG pipelines, libraries like LangChain's RecursiveCharacterTextSplitter
or semantic chunking with embeddings are recommended for optimal retrieval accuracy.
*/
