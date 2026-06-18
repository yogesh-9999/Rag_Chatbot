import { getCollection } from "../config/db.js";
import { flattenInsuranceRecord } from "../utils/formatter.js";
import { getEmbeddings } from "../services/embedding.service.js";

export async function handleBulkUpload(req, res) {
  const { records } = req.body;

  if (!records || !Array.isArray(records) || records.length === 0) {
    return res.status(400).json({
      error: "Request body must have a 'records' array with at least one item.",
    });
  }

  try {
    const collection = await getCollection("insurance_embeddings");
    const results = { inserted: [], skipped: [], failed: [] };

    for (const record of records) {
      if (!record.policyNumber || !record.name) {
        results.failed.push({ record, reason: "Missing required fields" });
        continue;
      }

      const existing = await collection.findOne({ policyNumber: record.policyNumber });
      if (existing) {
        results.skipped.push({ policyNumber: record.policyNumber, reason: "Already exists" });
        continue;
      }

      const textChunk = flattenInsuranceRecord(record);
      const embedding = await getEmbeddings(textChunk);

      await collection.insertOne({
        text: textChunk,
        embedding,
        policyNumber: record.policyNumber,
        customerName: record.name,
        insuranceType: record.insuranceType || "Unknown",
        rawData: record,
        createdAt: new Date(),
      });

      results.inserted.push(record.policyNumber);
    }

    return res.status(200).json({ message: "Upload complete", details: results });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}