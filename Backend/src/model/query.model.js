export function createQueryDocument(queryText, embedding) {
  return {
    queryText: String(queryText).trim(),
    embedding: embedding.map(num => Number(num)), 
    createdAt: new Date()
  };
}