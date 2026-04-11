import {
  ResearchSession,
  UploadedDocument,
  YoutubeSource,
  TopicResearch,
  AiReport,
  ChatMessage,
} from "../models/index.js";

// @desc    Create a new research session
// @route   POST /api/research/create
export const createSession = async (req, res, next) => {
  try {
    const { title, type } = req.body;

    if (!title) {
      return res.status(400).json({
        success: false,
        message: "Please provide a session title",
      });
    }

    const validTypes = ["pdf", "youtube", "topic", "mixed"];
    if (type && !validTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: `Invalid type. Must be one of: ${validTypes.join(", ")}`,
      });
    }

    const session = await ResearchSession.create({
      user_id: req.user.id,
      title,
      type: type || "topic",
    });

    res.status(201).json({
      success: true,
      message: "Research session created",
      session,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all sessions of logged-in user
// @route   GET /api/research/all
export const getAllSessions = async (req, res, next) => {
  try {
    const sessions = await ResearchSession.findAll({
      where: { user_id: req.user.id },
      order: [["created_at", "DESC"]],
    });

    res.status(200).json({
      success: true,
      count: sessions.length,
      sessions,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single session with all related data
// @route   GET /api/research/:id
export const getSessionById = async (req, res, next) => {
  try {
    const session = await ResearchSession.findOne({
      where: { id: req.params.id, user_id: req.user.id },
      include: [
        { model: UploadedDocument, as: "documents" },
        { model: YoutubeSource, as: "youtubeSources" },
        { model: TopicResearch, as: "topicResearches" },
        { model: AiReport, as: "reports" },
        { model: ChatMessage, as: "chatMessages", order: [["created_at", "ASC"]] },
      ],
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Session not found",
      });
    }

    res.status(200).json({
      success: true,
      session,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a session and all related data
// @route   DELETE /api/research/delete/:id
export const deleteSession = async (req, res, next) => {
  try {
    const session = await ResearchSession.findOne({
      where: { id: req.params.id, user_id: req.user.id },
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Session not found",
      });
    }

    // Delete all related records first
    await Promise.all([
      UploadedDocument.destroy({ where: { session_id: session.id } }),
      YoutubeSource.destroy({ where: { session_id: session.id } }),
      TopicResearch.destroy({ where: { session_id: session.id } }),
      AiReport.destroy({ where: { session_id: session.id } }),
      ChatMessage.destroy({ where: { session_id: session.id } }),
    ]);

    await session.destroy();

    res.status(200).json({
      success: true,
      message: "Session and all related data deleted",
    });
  } catch (error) {
    next(error);
  }
};
