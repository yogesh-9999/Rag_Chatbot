import { pipeline } from "@xenova/transformers";

console.log("⏳ Loading embedding model...");
export const extractor = await pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2");
console.log("✅ Embedding model loaded");