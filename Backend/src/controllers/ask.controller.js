import { getCollection } from "../config/db.js";
import { getEmbeddings } from "../services/embedding.service.js";
import {
  buildVectorSearchPipeline,
  buildVectorSearchPipelineForText,
} from "../services/vectorSearch.service.js";
import { getAnswerFromGemini } from "../services/gemini.service.js";

export async function askQuestion(req, res) {
  const { query, limit = 3 } = req.body;
  if (!query) return res.status(400).json({ error: "Query is required" });

  try {
    const queryEmbedding = await getEmbeddings(query);
    const collection = await getCollection("insurance_embeddings");
    const aggPipeline = buildVectorSearchPipeline(queryEmbedding, limit);
    const results = await collection.aggregate(aggPipeline).toArray();

    if (results.length === 0)
      return res.json({ answer: "No relevant information found." });

    const context = results.map((r) => r.text).join("\n\n");
    const answer = await getAnswerFromGemini(query, context);

    const sources = results.map((r) => ({
      policyNumber: r.policyNumber,
      customerName: r.customerName,
      score: r.score,
    }));

    console.log(answer, sources);

    try {
      const historyCollection = await getCollection("query_history");

      const docToInsert = {
        query,
        answer,
        sources,
        timestamp: new Date(),
      };
      console.log("Inserting document into query_history:", docToInsert);

      await historyCollection.insertOne(docToInsert);
    } catch (dbError) {
      // This will print the detailed validation breakdown in your server terminal
      console.error(
        "Validation Failed. Inside dbError.errInfo:",
        JSON.stringify(dbError.errInfo, null, 2),
      );
    }

    return res.status(200).json({
      answer,
      sources: results.map((r) => ({
        policyNumber: r.policyNumber,
        customerName: r.customerName,
        score: r.score,
      })),
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}

export async function askTextQuestion(req, res) {
  const { query, limit = 3 } = req.body;
  if (!query) return res.status(400).json({ error: "Query is required" });

  try {
    // 1. Get embedding for the user's question
    const queryEmbedding = await getEmbeddings(query);

    // SWITCHED: Query the new raw text collection
    const collection = await getCollection("text_document_embeddings");

    // 2. Build and run Atlas Vector Search
    const targetFields = {
      documentName: 1,
      chunkIndex: 1,
      totalChunks: 1,
    };

    // 2. Build and run Atlas Vector Search (passing targetFields as the 4th argument)
    const aggPipeline = buildVectorSearchPipelineForText(
      queryEmbedding,
      limit,
      "vector_index_text",
      targetFields,
    );

    const results = await collection.aggregate(aggPipeline).toArray();

    console.log(
      `Vector search returned ${results} and ${results.length} results for query: "${query}"`,
    );

    if (results.length === 0) {
      return res.json({ answer: "No relevant document context found." });
    }

    // 3. Combine matching text chunks into a single context string
    const context = results.map((r) => r.text).join("\n\n");

    // 4. Send context + question to Gemini
    const answer = await getAnswerFromGemini(query, context);

    // 5. Map sources to match the text document metadata structure
    const sources = results.map((r) => ({
      documentName: r.documentName || "Unknown Document",
      chunkIndex: r.chunkIndex,
      totalChunks: r.totalChunks,
      text: r.text, // <-- NEW: Directly extracts the matching text chunk snippet
      score: r.score, // Sent from Atlas Vector Search metadata
    }));
    // 6. Save history to your query_history collection
    try {
      const historyCollection = await getCollection("query_history");
      const docToInsert = {
        query,
        answer,
        sources, // Stored safely under your flexible query_history schema rules
        timestamp: new Date(),
      };

      await historyCollection.insertOne(docToInsert);
    } catch (dbError) {
      console.error(
        "History Validation Failed:",
        JSON.stringify(dbError.errInfo, null, 2),
      );
    }

    // 7. Return payload to client
    return res.status(200).json({ answer, sources });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
