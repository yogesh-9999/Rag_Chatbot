import { getCollection } from "../config/db.js";
import { getEmbeddings } from "../services/embedding.service.js";
import { chunkText } from "../utils/textSplitter.js";
import { extractTextFromFileOrUrl } from "../services/parser.service.js";

export async function handleUniversalUpload(req, res) {
  const { sourceType, url, documentName } = req.body;

  if (!sourceType) {
    return res.status(400).json({ error: "Missing 'sourceType' parameter." });
  }

  try {
    let rawText = "";
    let finalDocName = documentName || "Extracted Document";

    // 1. Differentiate between an uploaded file and a web URL scraping request
    if (sourceType.toLowerCase() === "url" || sourceType.toLowerCase() === "website") {
      rawText = await extractTextFromFileOrUrl("url", null, url);
      if (!documentName) finalDocName = url;
    } else {
      if (!req.file) {
        return res.status(400).json({ error: `File upload required for type: ${sourceType}` });
      }
      rawText = await extractTextFromFileOrUrl(sourceType, req.file.buffer);
      if (!documentName) finalDocName = req.file.originalname;
    }

    if (!rawText || rawText.trim().length === 0) {
      return res.status(420).json({ error: "Failed to extract readable text content." });
    }

    // 2. Split text recursively and ingest into your existing pipeline
    const textChunks = chunkText(rawText, 1000, 200);
    const collection = await getCollection("text_document_embeddings");
    const insertedChunks = [];

    for (let i = 0; i < textChunks.length; i++) {
      const chunk = textChunks[i];
      const embedding = await getEmbeddings(chunk);
     console.log(`Inserting chunk ${i + 1}/${textChunks.length} for document "${finalDocName}"`);
      await collection.insertOne({
        text: chunk,
        embedding,
        documentName: finalDocName,
        chunkIndex: i,
        totalChunks: textChunks.length,
        createdAt: new Date(),
      });

      insertedChunks.push(i);
    }

    return res.status(200).json({
      message: "Parsing, vector chunking, and index embedding successful.",
      details: {
        documentName: finalDocName,
        totalChunksProcessed: insertedChunks.length,
        sourceType
      }
    });

  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}