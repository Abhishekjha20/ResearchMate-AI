import { ResearchSession, UploadedDocument, YoutubeSource, TopicResearch, AiReport, ChatMessage } from "../models/index.js";
import { generateReport } from "../services/ai/index.js";

// ──────────────── Helper: Parse stored report ────────────────
const parseReport = (report) => {
  const raw = report.toJSON();
  try {
    const parsed = JSON.parse(raw.summary);
    return {
      id: raw.id,
      session_id: raw.session_id,
      title: parsed.title || raw.title,
      overview: parsed.overview || "",
      summary: parsed.summary || "",
      key_findings: parsed.key_findings || raw.key_points || "",
      conclusion: parsed.conclusion || raw.conclusion || "",
      next_steps: parsed.next_steps || "",
      created_at: raw.created_at,
      updated_at: raw.updated_at,
    };
  } catch {
    return {
      id: raw.id,
      session_id: raw.session_id,
      title: raw.title,
      overview: "",
      summary: raw.summary || "",
      key_findings: raw.key_points || "",
      conclusion: raw.conclusion || "",
      next_steps: "",
      created_at: raw.created_at,
      updated_at: raw.updated_at,
    };
  }
};

// ──────────────── POST /generate ────────────────
export const generate = async (req, res, next) => {
  try {
    const { sessionId } = req.body;

    if (!sessionId) {
      return res.status(400).json({ success: false, message: "sessionId is required" });
    }

    // Verify session belongs to user
    const session = await ResearchSession.findOne({
      where: { id: sessionId, user_id: req.user.id },
    });

    if (!session) {
      return res.status(404).json({ success: false, message: "Research session not found" });
    }

    // Gather all session data
    const [pdfs, youtubes, topics, chats] = await Promise.all([
      UploadedDocument.findAll({ where: { session_id: sessionId } }),
      YoutubeSource.findAll({ where: { session_id: sessionId } }),
      TopicResearch.findAll({ where: { session_id: sessionId } }),
      ChatMessage.findAll({ where: { session_id: sessionId } }),
    ]);

    // Check that session has at least some data
    if (pdfs.length === 0 && youtubes.length === 0 && topics.length === 0 && chats.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No research data found in this session. Add PDFs, YouTube videos, topics, or chat history first.",
      });
    }

    // Build data for AI
    const reportData = {
      title: session.title,
      pdfSummaries: pdfs.map((p) => ({ fileName: p.file_name, text: p.extracted_text || "" })),
      youtubeTranscripts: youtubes.map((y) => ({ videoTitle: y.video_title, transcript: y.transcript || "" })),
      topicResearch: topics.map((t) => ({ topic: t.topic, summary: t.ai_summary || "" })),
      chatHistory: chats.map((c) => ({ question: c.question, answer: c.answer })),
    };

    // Call AI
    const report = await generateReport(reportData);

    // Save to DB — full JSON in summary, extracted fields in key_points/conclusion
    const saved = await AiReport.create({
      session_id: sessionId,
      title: report.title || session.title,
      summary: JSON.stringify(report),
      key_points: report.key_findings || "",
      conclusion: report.conclusion || "",
    });

    res.status(201).json({
      success: true,
      message: "Report generated successfully",
      report: {
        id: saved.id,
        session_id: saved.session_id,
        title: report.title || session.title,
        overview: report.overview || "",
        summary: report.summary || "",
        key_findings: report.key_findings || "",
        conclusion: report.conclusion || "",
        next_steps: report.next_steps || "",
        created_at: saved.created_at,
        updated_at: saved.updated_at,
      },
    });
  } catch (error) {
    next(error);
  }
};

// ──────────────── GET /session/:sessionId ────────────────
export const getReportsBySession = async (req, res, next) => {
  try {
    const { sessionId } = req.params;

    const session = await ResearchSession.findOne({
      where: { id: sessionId, user_id: req.user.id },
    });

    if (!session) {
      return res.status(404).json({ success: false, message: "Research session not found" });
    }

    const reports = await AiReport.findAll({
      where: { session_id: sessionId },
      order: [["created_at", "DESC"]],
    });

    res.status(200).json({
      success: true,
      count: reports.length,
      reports: reports.map(parseReport),
    });
  } catch (error) {
    next(error);
  }
};

// ──────────────── GET /:id ────────────────
export const getReportById = async (req, res, next) => {
  try {
    const report = await AiReport.findByPk(req.params.id);

    if (!report) {
      return res.status(404).json({ success: false, message: "Report not found" });
    }

    // Verify ownership through session
    const session = await ResearchSession.findOne({
      where: { id: report.session_id, user_id: req.user.id },
    });

    if (!session) {
      return res.status(404).json({ success: false, message: "Report not found" });
    }

    res.status(200).json({
      success: true,
      report: parseReport(report),
    });
  } catch (error) {
    next(error);
  }
};

// ──────────────── DELETE /delete/:id ────────────────
export const deleteReport = async (req, res, next) => {
  try {
    const report = await AiReport.findByPk(req.params.id);

    if (!report) {
      return res.status(404).json({ success: false, message: "Report not found" });
    }

    // Verify ownership through session
    const session = await ResearchSession.findOne({
      where: { id: report.session_id, user_id: req.user.id },
    });

    if (!session) {
      return res.status(404).json({ success: false, message: "Report not found" });
    }

    await report.destroy();

    res.status(200).json({
      success: true,
      message: "Report deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
