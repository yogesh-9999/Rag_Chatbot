export function createInsuranceDocument(rawData, textChunk, embedding) {
  return {
    policyNumber: String(rawData.policyNumber).trim(),
    customerName: String(rawData.name).trim(),
    insuranceType: String(rawData.insuranceType || "Unknown").trim(),
    text: textChunk,
    // Ensure all vectors are explicitly stored as Javascript Numbers (which maps to BSON Double)
    embedding: embedding.map(num => Number(num)), 
    rawData: rawData,
    createdAt: rawData.createdAt || new Date(),
    updatedAt: new Date()
  };
}