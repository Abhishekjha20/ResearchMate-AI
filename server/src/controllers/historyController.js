import {
  ResearchSession,
  UploadedDocument,
  YoutubeSource,
  TopicResearch,
  AiReport,
  ChatMessage,
} from "../models/index.js";
import fs from "fs";

// ──────────────── GET /all ────────────────
// @desc    Get full research history of logged-in user
export const getAllHistory = async (req, res, next) => {
  try {
    const sessions = await ResearchSession.findAll({
      where: { user_id: req.user.id },
      order: [["created_at", "DESC"]],
      include: [
        {
          model: UploadedDocument,
          as: "documents",
          attributes: ["id", "file_name", "created_at"],
        },
        {
          model: YoutubeSource,
          as: "youtubeSources",
          attributes: ["id", "video_url", "video_title", "created_at"],
        },
        {
          model: TopicResearch,
          as: "topicResearches",
          attributes: ["id", "topic", "created_at"],
        },
        {
          model: AiReport,
          as: "reports",
          attributes: ["id", "title", "created_at"],
        },
        {
          model: ChatMessage,
          as: "chatMessages",
          attributes: ["id", "question", "created_at"],
        },
      ],
    });

    // Build summary stats
    const history = sessions.map((session) => {
      const s = session.toJSON();
      return {
        ...s,
        stats: {
          documents: s.documents.length,
          youtubeSources: s.youtubeSources.length,
          topicResearches: s.topicResearches.length,
          reports: s.reports.length,
          chatMessages: s.chatMessages.length,
          total:
            s.documents.length +
            s.youtubeSources.length +
            s.topicResearches.length +
            s.reports.length +
            s.chatMessages.length,
        },
      };
    });

    res.status(200).json({
      success: true,
      count: history.length,
      sessions: history,
    });
  } catch (error) {
    next(error);
  }
};

// ──────────────── GET /:sessionId ────────────────
// @desc    Get detailed history for a single session
export const getSessionHistory = async (req, res, next) => {
  try {
    const session = await ResearchSession.findOne({
      where: { id: req.params.sessionId, user_id: req.user.id },
      include: [
        { model: UploadedDocument, as: "documents", attributes: { exclude: ["extracted_text"] } },
        { model: YoutubeSource, as: "youtubeSources", attributes: { exclude: ["transcript"] } },
        { model: TopicResearch, as: "topicResearches", attributes: { exclude: ["ai_summary"] } },
        { model: AiReport, as: "reports", attributes: { exclude: ["summary", "key_points", "conclusion"] } },
        {
          model: ChatMessage,
          as: "chatMessages",
          attributes: ["id", "question", "created_at"],
          order: [["created_at", "ASC"]],
        },
      ],
    });

    if (!session) {
      return res.status(404).json({ success: false, message: "Session not found" });
    }

    const s = session.toJSON();

    res.status(200).json({
      success: true,
      session: {
        ...s,
        stats: {
          documents: s.documents.length,
          youtubeSources: s.youtubeSources.length,
          topicResearches: s.topicResearches.length,
          reports: s.reports.length,
          chatMessages: s.chatMessages.length,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// ──────────────── DELETE /delete/:id ────────────────
// @desc    Delete a session and ALL related data (full cascade)
export const deleteSessionHistory = async (req, res, next) => {
  try {
    const session = await ResearchSession.findOne({
      where: { id: req.params.id, user_id: req.user.id },
    });

    if (!session) {
      return res.status(404).json({ success: false, message: "Session not found" });
    }

    // Get PDF file paths before deleting DB records
    const documents = await UploadedDocument.findAll({
      where: { session_id: session.id },
      attributes: ["file_path"],
    });

    // Delete all related records
    await Promise.all([
      UploadedDocument.destroy({ where: { session_id: session.id } }),
      YoutubeSource.destroy({ where: { session_id: session.id } }),
      TopicResearch.destroy({ where: { session_id: session.id } }),
      AiReport.destroy({ where: { session_id: session.id } }),
      ChatMessage.destroy({ where: { session_id: session.id } }),
    ]);

    // Delete session
    await session.destroy();

    // Clean up uploaded files from disk
    for (const doc of documents) {
      if (doc.file_path && fs.existsSync(doc.file_path)) {
        fs.unlinkSync(doc.file_path);
      }
    }

    res.status(200).json({
      success: true,
      message: "Session and all related data deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
