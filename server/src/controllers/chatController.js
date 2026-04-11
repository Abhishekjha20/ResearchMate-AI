import { askAI } from "../services/ai/index.js";
import {
  ChatMessage,
  ResearchSession,
  UploadedDocument,
  YoutubeSource,
  TopicResearch,
} from "../models/index.js";

// Helper: gather all session context for AI
const buildSessionContext = async (sessionId) => {
  const parts = [];

  // PDF texts
  const docs = await UploadedDocument.findAll({
    where: { session_id: sessionId },
    attributes: ["file_name", "extracted_text"],
  });
  if (docs.length > 0) {
    parts.push(
      "PDF Documents:\n" +
        docs
          .map((d) => `[${d.file_name}]\n${d.extracted_text?.substring(0, 8000) || ""}`)
          .join("\n\n")
    );
  }

  // YouTube transcripts
  const videos = await YoutubeSource.findAll({
    where: { session_id: sessionId },
    attributes: ["video_title", "transcript"],
  });
  if (videos.length > 0) {
    parts.push(
      "YouTube Transcripts:\n" +
        videos
          .map((v) => `[${v.video_title || "Untitled"}]\n${v.transcript?.substring(0, 8000) || ""}`)
          .join("\n\n")
    );
  }

  // Topic research
  const topics = await TopicResearch.findAll({
    where: { session_id: sessionId },
    attributes: ["topic", "ai_summary"],
  });
  if (topics.length > 0) {
    parts.push(
      "Topic Research:\n" +
        topics
          .map((t) => `[${t.topic}]\n${t.ai_summary?.substring(0, 5000) || ""}`)
          .join("\n\n")
    );
  }

  return parts.join("\n\n---\n\n");
};

// @desc    Ask AI a question based on session context
// @route   POST /api/chat/ask
export const askQuestion = async (req, res, next) => {
  try {
    const { sessionId, question } = req.body;

    // Validation
    if (!sessionId || !question) {
      return res.status(400).json({
        success: false,
        message: "Please provide sessionId and question",
      });
    }

    // Verify session belongs to user
    const session = await ResearchSession.findOne({
      where: { id: sessionId, user_id: req.user.id },
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Research session not found",
      });
    }

    // Build context from all session data
    const context = await buildSessionContext(sessionId);

    // Call AI
    const answer = await askAI(question, context);

    // Save to DB
    const chatMessage = await ChatMessage.create({
      session_id: sessionId,
      question,
      answer,
    });

    res.status(201).json({
      success: true,
      chatMessage: {
        id: chatMessage.id,
        session_id: chatMessage.session_id,
        question: chatMessage.question,
        answer: chatMessage.answer,
        created_at: chatMessage.created_at,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all chat messages for a session
// @route   GET /api/chat/session/:sessionId
export const getChatBySession = async (req, res, next) => {
  try {
    // Verify session belongs to user
    const session = await ResearchSession.findOne({
      where: { id: req.params.sessionId, user_id: req.user.id },
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Research session not found",
      });
    }

    const chatMessages = await ChatMessage.findAll({
      where: { session_id: req.params.sessionId },
      order: [["created_at", "ASC"]],
    });

    res.status(200).json({
      success: true,
      count: chatMessages.length,
      chatMessages,
    });
  } catch (error) {
    next(error);
  }
};
