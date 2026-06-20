// // AI.service.js

// import { ai as gemini } from "../config/gemini.js"
// import OpenAI from "openai"
// // import DeepSeek from "deepseek"
// import { AzureOpenAI } from "openai"

// const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
// // const deepseek = new DeepSeek({ apiKey: process.env.DEEPSEEK_API_KEY })
// const azure = new AzureOpenAI({
//   apiKey: process.env.AZURE_OPENAI_API_KEY,
//   endpoint: process.env.AZURE_OPENAI_ENDPOINT,
// })

// function buildPrompt(query, context) {
//   return `
// Use the context provided to answer the question.
// If no context is given, strictly mention "No content found" but still generate an answer.

// Context:
// ${context || "No content found"}

// Question:
// ${query}
//   `.trim()
// }

// export async function getAIResponse(provider, query, context, model) {
//   const prompt = buildPrompt(query, context)

//   switch (provider.toLowerCase()) {

//     case "gemini":
//       const geminiResp = await gemini.models.generateContent({
//         model: model || "gemini-2.5-flash",
//         contents: prompt,
//       })
//       console.log("Gemini Response:", geminiResp.text)
//       return geminiResp.text

    
//     case "openai":

//       const openaiResp = await openai.chat.completions.create({
//         model: model || "gpt-4o-mini",
//         messages: [{ role: "user", content: prompt }],
//       })
//       console.log("OpenAI Response:", openaiResp.choices[0].message.content)
//       return openaiResp.choices[0].message.content

//     case "deepseek":
//       const deepseekResp = await deepseek.chat.completions.create({
//         model: model || "deepseek-chat",
//         messages: [{ role: "user", content: prompt }],
//       })
//       console.log("DeepSeek Response:", deepseekResp.choices[0].message.content)
//       return deepseekResp.choices[0].message.content

      

//     case "microsoft":
//       const azureResp = await azure.chat.completions.create({
//         model: model || "gpt-4o",
//         messages: [{ role: "user", content: prompt }],
//       })
//       console.log("Microsoft Copilot Response:", azureResp.choices[0].message.content)
//       return azureResp.choices[0].message.content

//     default:
//       throw new Error(`Unknown provider: ${provider}`)
//   }
// }

// /*
// Summary:
// Unified AI service with dynamic model selection.
// Providers and supported models:
// - Gemini: gemini-2.5-flash, gemini-2.5-pro
// - OpenAI: gpt-4o, gpt-4o-mini, gpt-4.1, gpt-4.1-mini
// - DeepSeek: deepseek-chat, deepseek-coder
// - Microsoft Copilot (Azure OpenAI): gpt-4o, gpt-4o-mini, gpt-4.1, gpt-4.1-mini

// Function getAIResponse(provider, query, context, model) routes requests to the chosen provider,
// executes with the specified model, and logs the response.
// */
