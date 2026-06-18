// import { getCollection } from "../config/db.js";

import { getCollection } from "../config/db.js";
import { flattenInsuranceRecord } from "../utils/formatter.js";
import { getEmbeddings } from "../services/embedding.service.js";

export async function getRecords(req, res) {
  try {
    const collection = await getCollection("insurance_embeddings");
    const filter = {};
    if (req.query.type) filter.insuranceType = { $regex: req.query.type, $options: "i" };
    if (req.query.name) filter.customerName = { $regex: req.query.name, $options: "i" };
    if (req.query.policyNumber) filter.policyNumber = req.query.policyNumber;

    const records = await collection
      .find(filter, { projection: { embedding: 0 } })
      .sort({ createdAt: -1 })
      .toArray();

    return res.status(200).json({ total: records.length, records });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}

export async function updateRecord(req, res) {
  const { policyNumber } = req.params;
  const updatedRecord = req.body;

  try {
    const collection = await getCollection("insurance_embeddings");
    const existing = await collection.findOne({ policyNumber });

    if (!existing) return res.status(404).json({ error: "Record not found" });

    const mergedRecord = { ...existing.rawData, ...updatedRecord, policyNumber };
    const textChunk = flattenInsuranceRecord(mergedRecord);
    const embedding = await getEmbeddings(textChunk);

    await collection.updateOne(
      { policyNumber },
      {
        $set: {
          text: textChunk,
          embedding,
          customerName: mergedRecord.name || existing.customerName,
          insuranceType: mergedRecord.insuranceType || existing.insuranceType,
          rawData: mergedRecord,
          updatedAt: new Date(),
        },
      }
    );

    return res.status(200).json({ message: `✅ Updated and re-embedded: ${policyNumber}` });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}

export async function deleteRecord(req, res) {
  try {
    const collection = await getCollection("insurance_embeddings");
    const result = await collection.deleteOne({ policyNumber: req.params.policyNumber });

    if (result.deletedCount === 0) return res.status(404).json({ error: "Record not found" });
    return res.status(200).json({ message: "✅ Deleted record successfully" });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}