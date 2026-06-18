export function buildVectorSearchPipeline(queryEmbedding, limit = 3) {
  return [
    {
      $vectorSearch: {
        queryVector: queryEmbedding,
        path: "embedding",
        numCandidates: 10,
        limit,
        index: "vector_index",
      },
    },
    {
      $project: {
        text: 1,
        policyNumber: 1,
        customerName: 1,
        insuranceType: 1,
        score: { $meta: "vectorSearchScore" },
      },
    },
  ];
}

export function buildVectorSearchPipelineForText(queryEmbedding, limit = 3, indexName = "vector_index_text", fields = {}) {
  return [
    {
      $vectorSearch: {
        queryVector: queryEmbedding,
        path: "embedding",
        numCandidates: limit * 10, // Good practice to scale candidates with your limit
        limit,
        index: indexName, // Dynamic index name matching Atlas
      },
    },
    {
      $project: {
        text: 1,
        score: { $meta: "vectorSearchScore" },
        ...fields, // Dynamically includes collection-specific fields
      },
    },
  ];
}