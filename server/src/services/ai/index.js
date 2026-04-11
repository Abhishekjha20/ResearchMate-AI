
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

// Convert any value to a plain string (handles arrays, objects, etc.)
const toStr = (val) => {
  if (val == null) return "";
  if (typeof val === "string") return val;
  if (Array.isArray(val)) return val.map((v) => (typeof v === "string" ? `• ${v}` : `• ${JSON.stringify(v)}`)).join("\n");
  if (typeof val === "object") return JSON.stringify(val, null, 2);
  return String(val);
};

// Ensure every value in a parsed AI response is a plain string
const normalizeResult = (obj) => {
  const result = {};
  for (const key of Object.keys(obj)) {
    result[key] = toStr(obj[key]);
  }
  return result;
};

// Robust JSON parser with multiple fallback strategies
const safeParseAIJSON = (raw, fallbackObj) => {
  // Strip markdown code fences
  let text = raw.replace(/```(?:json)?\s*/gi, "").replace(/```/g, "").trim();

  // Strategy 1: Direct JSON parse
  try { return normalizeResult(JSON.parse(text)); } catch {}

  // Strategy 2: Extract { ... } substring and parse
  const braceStart = text.indexOf("{");
  const braceEnd = text.lastIndexOf("}");
  if (braceStart >= 0 && braceEnd > braceStart) {
    try { return normalizeResult(JSON.parse(text.substring(braceStart, braceEnd + 1))); } catch {}
  }

  // Strategy 3: Extract field values between "key": markers
  const keys = Object.keys(fallbackObj);
  const markers = [];

  for (const key of keys) {
    const idx = text.indexOf(`"${key}"`);
    if (idx === -1) continue;
    const colonIdx = text.indexOf(":", idx + key.length + 2);
    if (colonIdx === -1) continue;
    markers.push({ key, valueStart: colonIdx + 1 });
  }

  if (markers.length > 0) {
    markers.sort((a, b) => a.valueStart - b.valueStart);
    const result = {};
    let hasContent = false;

    for (let i = 0; i < markers.length; i++) {
      const start = markers[i].valueStart;
      const end = i + 1 < markers.length
        ? text.lastIndexOf(",", markers[i + 1].valueStart)
        : (braceEnd > 0 ? braceEnd : text.length);

      let val = text.substring(start, end > start ? end : text.length).trim();

      // Remove JSON wrappers
      if (val.startsWith('"')) val = val.substring(1);
      if (val.endsWith('"')) val = val.slice(0, -1);
      if (val.startsWith("[")) val = val.substring(1);
      if (val.endsWith("]")) val = val.slice(0, -1);
      val = val.replace(/[\s,]*$/, "");

      // Unescape
      val = val.replace(/\\n/g, "\n").replace(/\\"/g, '"');

      // Normalize bullet points
      val = val
        .split("\n")
        .map((l) => {
          l = l.trim().replace(/^["',]+/, "").replace(/["',]+$/, "").trim();
          if (!l) return "";
          if (/^[*•\-]\s/.test(l)) return "• " + l.replace(/^[*•\-]\s*/, "");
          return l;
        })
        .filter(Boolean)
        .join("\n");

      if (val) hasContent = true;
      result[markers[i].key] = val;
    }

    // Fill missing keys
    for (const key of keys) {
      if (!(key in result)) result[key] = "";
    }

    if (hasContent) return result;
  }

  // Last resort: raw text in first field
  const firstKey = keys[0];
  return { ...fallbackObj, [firstKey]: raw };
};

// ──────────────── 1. Summarize Text ────────────────
export const summarizeText = async (text, sourceType = "document") => {
  const prompt = `You are an expert research assistant. Analyze and summarize the following ${sourceType} content.

Return a valid JSON object with exactly these keys (ALL values must be strings, NOT arrays):
{
  "summary": "A clear, concise summary (150-300 words)",
  "key_points": "5-8 bullet points of the most important findings, each on a new line starting with •",
  "conclusion": "A brief conclusion with main takeaways (100-150 words)"
}

Content to analyze:
---
${text.substring(0, 30000)}
---

IMPORTANT: Return ONLY the JSON object. All values MUST be strings. Do NOT use arrays. No markdown code fences.`;

  const raw = await generateContent(prompt);
  return safeParseAIJSON(raw, { summary: "", key_points: "", conclusion: "" });
};

// ──────────────── 2. Research Topic ────────────────
export const researchTopic = async (topic) => {
  const prompt = `You are an expert research assistant. Conduct a comprehensive research analysis on the following topic:

Topic: "${topic}"

Return a valid JSON object with exactly these keys (ALL values must be strings, NOT arrays):
{
  "overview": "A detailed introduction to the topic (200-300 words)",
  "key_points": "Key concepts and theories, each on a new line starting with •",
  "important_insights": "Important findings, perspectives, current state of research, and future directions",
  "conclusion": "A concise conclusion summarizing the research (100-150 words)"
}

IMPORTANT: Return ONLY the JSON object. All values MUST be strings. Do NOT use arrays. No markdown code fences.`;

  const raw = await generateContent(prompt);
  return safeParseAIJSON(raw, { overview: "", key_points: "", important_insights: "", conclusion: "" });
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

Return a valid JSON object with exactly these keys (ALL values must be strings, NOT arrays):
{
  "title": "A refined, academic title for this research",
  "overview": "A high-level overview of the research scope and objectives (150-250 words)",
  "summary": "A detailed executive summary covering methodology, sources analyzed, and main outcomes (250-400 words)",
  "key_findings": "The most important discoveries and patterns, each on a new line starting with •",
  "conclusion": "Final conclusions, takeaways, and significance of the research (150-250 words)",
  "next_steps": "Recommended next steps and suggestions, each on a new line starting with •"
}

IMPORTANT: Return ONLY the JSON object. All values MUST be strings. Do NOT use arrays. No markdown code fences.`;

  const raw = await generateContent(prompt);
  return safeParseAIJSON(raw, { title: title, overview: "", summary: "", key_findings: "", conclusion: "", next_steps: "" });
};

export default { summarizeText, researchTopic, askAI, generateReport };
