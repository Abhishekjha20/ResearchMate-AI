
import * as huggingface from "./providers/huggingface.js";
// import * as gemini from "./providers/gemini.js";

const providers = {
  huggingface,
};

const AI_PROVIDER = process.env.AI_PROVIDER || "huggingface";

const getProvider = () => {
  const provider = providers[AI_PROVIDER];
  if (!provider) {
    throw new Error(
      `Unknown AI_PROVIDER "${AI_PROVIDER}". Available: ${Object.keys(providers).join(", ")}`
    );
  }
  return provider;
};

// ──────────────── Core helper ────────────────
const generateContent = (prompt) => getProvider().generateContent(prompt);

// ──────────────── 1. Summarize Text ────────────────
export const summarizeText = async (text, sourceType = "document") => {
  const prompt = `You are an expert research assistant. Analyze and summarize the following ${sourceType} content.

Return a valid JSON object with exactly these keys:
{
  "summary": "A clear, concise summary (150-300 words)",
  "key_points": "5-8 bullet points of the most important findings (use markdown bullet points)",
  "conclusion": "A brief conclusion with main takeaways (100-150 words)"
}

Content to analyze:
---
${text.substring(0, 30000)}
---

IMPORTANT: Return ONLY the JSON object, no markdown code fences, no extra text.`;

  const raw = await generateContent(prompt);

  const cleaned = raw.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    return {
      summary: raw,
      key_points: "",
      conclusion: "",
    };
  }
};

// ──────────────── 2. Research Topic ────────────────
export const researchTopic = async (topic) => {
  const prompt = `You are an expert research assistant. Conduct a comprehensive research analysis on the following topic:

Topic: "${topic}"

Return a valid JSON object with exactly these keys:
{
  "overview": "A detailed introduction to the topic (200-300 words)",
  "key_points": "Key concepts, theories, and important bullet points (use markdown bullet points)",
  "important_insights": "Important findings, different perspectives, current state of research, and future directions",
  "conclusion": "A concise conclusion summarizing the research (100-150 words)"
}

IMPORTANT: Return ONLY the JSON object, no markdown code fences, no extra text.`;

  const raw = await generateContent(prompt);

  const cleaned = raw.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    return {
      overview: raw,
      key_points: "",
      important_insights: "",
      conclusion: "",
    };
  }
};

// ──────────────── 3. Ask AI (Chat) ────────────────
export const askAI = async (question, context = "") => {
  const prompt = `You are an expert research assistant helping a user with their research.

${context ? `Research Context:\n---\n${context.substring(0, 20000)}\n---\n` : ""}
User Question: "${question}"

Provide a clear, detailed, and accurate answer. If the question relates to the provided context, base your answer on that context. If no context is provided, use your general knowledge but mention that the answer is based on general knowledge.

Be helpful, precise, and cite relevant concepts where appropriate.`;

  return generateContent(prompt);
};

// ──────────────── 4. Generate Report ────────────────
export const generateReport = async ({ title, pdfSummaries = [], youtubeTranscripts = [], topicResearch = [], chatHistory = [] }) => {
  let contextParts = [];

  if (pdfSummaries.length > 0) {
    contextParts.push(`PDF Documents:\n${pdfSummaries.map((p, i) => `Document ${i + 1} (${p.fileName}):\n${p.text.substring(0, 5000)}`).join("\n\n")}`);
  }

  if (youtubeTranscripts.length > 0) {
    contextParts.push(`YouTube Videos:\n${youtubeTranscripts.map((y, i) => `Video ${i + 1} (${y.videoTitle || "Untitled"}):\n${y.transcript.substring(0, 5000)}`).join("\n\n")}`);
  }

  if (topicResearch.length > 0) {
    contextParts.push(`Topic Research:\n${topicResearch.map((t, i) => `Topic ${i + 1}: ${t.topic}\n${t.summary || ""}`).join("\n\n")}`);
  }

  if (chatHistory.length > 0) {
    contextParts.push(`Q&A History:\n${chatHistory.map((c) => `Q: ${c.question}\nA: ${c.answer}`).join("\n\n")}`);
  }

  const prompt = `You are an expert research assistant. Generate a comprehensive research report based on all the following research data collected during a research session.

Research Title: "${title}"

${contextParts.join("\n\n---\n\n")}

Return a valid JSON object with exactly these keys:
{
  "title": "A refined, academic title for this research",
  "overview": "A high-level overview of the research scope and objectives (150-250 words)",
  "summary": "A detailed executive summary covering methodology, sources analyzed, and main outcomes (250-400 words)",
  "key_findings": "The most important discoveries, insights, and patterns found across all sources (use markdown bullet points, 6-10 items)",
  "conclusion": "Final conclusions, takeaways, and significance of the research (150-250 words)",
  "next_steps": "Recommended next steps, further research areas, and actionable suggestions (use markdown bullet points, 4-6 items)"
}

IMPORTANT: Return ONLY the JSON object, no markdown code fences, no extra text.`;

  const raw = await generateContent(prompt);

  const cleaned = raw.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    return {
      title: title,
      overview: raw,
      summary: "",
      key_findings: "",
      conclusion: "",
      next_steps: "",
    };
  }
};

export default { summarizeText, researchTopic, askAI, generateReport };
