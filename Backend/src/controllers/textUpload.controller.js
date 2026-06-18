import { getCollection } from "../config/db.js";
import { getEmbeddings } from "../services/embedding.service.js";
import { chunkText } from "../utils/textSplitter.js";

export async function handleTextUpload(req, res) {
  const { text, documentName } = req.body;

  if (!text || typeof text !== "string") {
    return res.status(400).json({
      error: "Request body must contain a 'text' string.",
    });
  }

  try {
    // SWITCHED: Now using a dedicated collection for text chunks
    const collection = await getCollection("text_document_embeddings");
    const insertedChunks = [];

    // 1. Split the text into smaller chunks
    const textChunks = chunkText(text, 1000, 200); 

    // 2. Process and save each chunk
    for (let i = 0; i < textChunks.length; i++) {
      const chunk = textChunks[i];
      
      // Generate the embedding for the current chunk
      const embedding = await getEmbeddings(chunk);

      const documentPayload = {
        text: chunk,
        embedding,
        documentName: documentName || "Untitled Document",
        chunkIndex: i,
        totalChunks: textChunks.length,
        createdAt: new Date(),
      };

      await collection.insertOne(documentPayload);
      insertedChunks.push({ chunkIndex: i, length: chunk.length });
    }

    return res.status(200).json({
      message: "Text processing and embedding generation complete.",
      details: {
        collectionUsed: "text_document_embeddings",
        totalChunksProcessed: insertedChunks.length,
        chunks: insertedChunks
      }
    });

  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}