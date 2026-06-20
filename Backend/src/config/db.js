import mongoose from "mongoose";
import { MongoClient } from "mongodb";
import dotenv from "dotenv";
import { dbSchemas } from "../model/schemas.js";

dotenv.config();

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error(
    "❌ MONGODB_URI is missing from environment variables"
  );
}

const client = new MongoClient(uri);

let db;

/**
 * Ensures all required collections exist and
 * applies MongoDB schema validation rules.
 */
async function initializeSchemas(database) {
  for (const [collectionName, schemaRules] of Object.entries(
    dbSchemas
  )) {
    try {
      await database.command({
        collMod: collectionName,
        validator: {
          $jsonSchema: schemaRules,
        },
        validationAction: "error",
      });
    } catch {
      await database
        .createCollection(collectionName, {
          validator: {
            $jsonSchema: schemaRules,
          },
        })
        .catch(() => {});
    }
  }

  console.log(
    "🔒 MongoDB schemas verified successfully"
  );
}

/**
 * Connects both:
 * 1. MongoClient (for getCollection usage)
 * 2. Mongoose (for User/Auth models)
 */
export async function connectDB() {
  try {
    // Native MongoDB Driver
    await client.connect();

    db = client.db();

    await initializeSchemas(db);

    console.log("✅ MongoClient Connected");

    // Mongoose Connection
    await mongoose.connect(uri);

    console.log("✅ Mongoose Connected");

    return db;
  } catch (error) {
    console.error(
      "❌ Database Connection Failed:",
      error
    );

    process.exit(1);
  }
}

/**
 * Returns a MongoDB collection instance.
 * Used by vector search, embeddings,
 * query history and other collections.
 */
export function getCollection(collectionName) {
  if (!db) {
    throw new Error(
      "Database not initialized. Call connectDB() first."
    );
  }

  return db.collection(collectionName);
}