import { ai } from "../config/gemini.js";

export async function getAnswerFromGemini(query, context) {
  const prompt = `
You are an insurance assistant.
Use ONLY the information provided in the context below.
If the answer is not present in the context, reply: "I couldn't find that information in the policy records."

Context:
${context}

Question:
${query}
  `.trim();

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
  });

  return response.text;
}