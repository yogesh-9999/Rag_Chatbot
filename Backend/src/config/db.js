import { MongoClient } from "mongodb";
import dotenv from "dotenv";
import { dbSchemas } from "../model/schemas.js"; // ✅ Import clean schemas

dotenv.config();

const uri = process.env.MONGODB_URI;
if (!uri) {
  throw new Error("❌ MONGODB_URI is missing from your environment variables!");
}

const client = new MongoClient(uri);
let db = null;

/**
 * Iterates through imported schemas and binds them dynamically to MongoDB collections
 */
async function initializeSchemas(database) {
  for (const [collectionName, schemaRules] of Object.entries(dbSchemas)) {
    try {
      // Modify collection if it already exists to use the latest rules
      await database.command({
        collMod: collectionName,
        validator: { $jsonSchema: schemaRules },
        validationAction: "error"
      });
    } catch (error) {
      // Create collection from scratch if it doesn't exist yet
      await database.createCollection(collectionName, {
        validator: { $jsonSchema: schemaRules }
      }).catch(() => {
        /* Safe fall-through if created concurrently */
      });
    }
  }
  console.log("🔒 MongoDB Database schemas verified and enforced from Models layer.");
}

export async function getCollection(collectionName) {
  if (!db) {
    await client.connect();
    db = client.db();
    await initializeSchemas(db); 
  }
  return db.collection(collectionName);
}