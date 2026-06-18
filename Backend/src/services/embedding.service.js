import { extractor } from "../config/embedder.js";

export async function getEmbeddings(text) {
  const output = await extractor(text, { pooling: "mean", normalize: true });
  return Array.from(output.data);
}