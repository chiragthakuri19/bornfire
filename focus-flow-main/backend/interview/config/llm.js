import { ChatGroq } from "@langchain/groq";

let llmInstance = null;

export const getLLM = () => {
  if (llmInstance) return llmInstance;
  const key = process.env.GROQ_API_KEY?.trim();
  if (key && key !== "gsk_your_groq_api_key_here") {
    try {
      llmInstance = new ChatGroq({
        apiKey: key,
        model: "openai/gpt-oss-120b",
        temperature: 0.4,
        maxTokens: 2500,
        maxRetries: 2
      });
      console.log("[LLM] Connected to Groq LLM (openai/gpt-oss-120b)");
      return llmInstance;
    } catch (e) {
      console.warn("[LLM] Failed to initialize ChatGroq:", e.message);
    }
  }
  return null;
};

export default getLLM;
