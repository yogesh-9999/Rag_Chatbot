import { executeInsuranceQuery, executeTextDocumentQuery } from "../services/ask.service.js";

/**
 * POST /api/ask
 */
export async function askQuestion(req, res) {
  const { query, limit = 3 } = req.body;
  if (!query) return res.status(400).json({ error: "Query is required" });

  try {
    const result = await executeInsuranceQuery({
      query,
      limit,
      user: req.user,
    });

    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}

/**
 * POST /api/ask-text
 */
export async function askTextQuestion(req, res) {
  const { query, limit = 3 } = req.body;
  if (!query) return res.status(400).json({ error: "Query is required" });

  try {
    const result = await executeTextDocumentQuery({
      query,
      limit,
      user: req.user,
    });

    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}