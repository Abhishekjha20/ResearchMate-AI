import { InferenceClient } from "@huggingface/inference";

const client = new InferenceClient(process.env.HF_API_KEY || "");
const model = process.env.HF_MODEL || "meta-llama/Llama-3.1-8B-Instruct";

export const generateContent = async (prompt) => {
  const result = await client.chatCompletion({
    model,
    messages: [{ role: "user", content: prompt }],
    max_tokens: 2048,
    temperature: 0.7,
  });
  return result.choices[0].message.content.trim();
};
