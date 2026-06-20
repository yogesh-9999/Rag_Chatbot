import { getCollection } from "../config/db.js";
import { getEmbeddings } from "../services/embedding.service.js";
import { getAnswerFromGemini } from "../services/gemini.service.js";
import { saveQueryHistory } from "../services/query.service.js";
import { getCachedQuery, cacheQueryResponse } from "../services/redis.service.js";
import {
  buildVectorSearchPipeline,
  buildVectorSearchPipelineForText,
} from "../services/vectorSearch.service.js";

// import { getAIResponse } from "./AI.service.js";
/**
 * Executes a RAG query against the insurance structured vector database
 */
export async function executeInsuranceQuery({ query, limit, user }) {
  const queryEmbedding = await getEmbeddings(query);
  const collection = await getCollection("insurance_embeddings");
  const aggPipeline = buildVectorSearchPipeline(queryEmbedding, limit);
  const results = await collection.aggregate(aggPipeline).toArray();

  if (results.length === 0) {
    return { answer: "No relevant information found.", sources: [] };
  }

  const context = results.map((r) => r.text).join("\n\n");
  const answer = await getAnswerFromGemini(query, context);

  const sources = results.map((r) => ({
    policyNumber: r.policyNumber,
    customerName: r.customerName,
    score: r.score,
  }));

  try {
    await saveQueryHistory({
      query,
      answer,
      sources,
      userId: user.id,
      userName: user.username || user.email,
    });
  } catch (dbError) {
    console.error(
      "Validation Failed. Inside dbError.errInfo:",
      JSON.stringify(dbError.errInfo, null, 2)
    );
  }

  return { answer, sources };
}

/**
 * Executes a cached RAG query against the unstructured text vector database
 */
export async function executeTextDocumentQuery({ query, limit, user }) {
  const cachedResponse = await getCachedQuery(user.id, query);
  if (cachedResponse) {
    console.log(`💾 Cache HIT for user [${user.id}]`);
    return {
      answer: cachedResponse.answer,
      cached: true,
    };
  }

  const queryEmbedding = await getEmbeddings(query);
  const collection = await getCollection("text_document_embeddings");

  const targetFields = {
    documentName: 1,
    chunkIndex: 1,
    totalChunks: 1,
  };

  const aggPipeline = buildVectorSearchPipelineForText(
    queryEmbedding,
    limit,
    "vector_index_text",
    targetFields
  );

  const results = await collection.aggregate(aggPipeline).toArray();

  console.log(
    `Vector search returned ${results.length} results for query: "${query}"`
  );

  if (results.length === 0) {
    return { answer: "No relevant document context found.", sources: [] };
  }

  const context = results.map((r) => r.text).join("\n\n");
  const answer = await getAnswerFromGemini(query, context);
  // const answer = await getAIResponse("gemini", query, context, "gemini-2.5-flash");

  const sources = results.map((r) => ({
    documentName: r.documentName || "Unknown Document",
    chunkIndex: r.chunkIndex,
    totalChunks: r.totalChunks,
    text: r.text,
    score: r.score,
  }));

  try {
    await cacheQueryResponse({
      userId: user.id,
      query,
      answer,
    });

    await saveQueryHistory({
      query,
      answer,
      sources,
      userId: user.id,
      userName: user.username || user.email,
    });
  } catch (dbError) {
    console.error(
      "History Validation Failed:",
      JSON.stringify(dbError.errInfo, null, 2)
    );
  }

  return { answer, sources };
}