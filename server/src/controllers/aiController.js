import { researchTopic, summarizeText } from "../services/ai/index.js";
import {
  TopicResearch,
  ResearchSession,
  UploadedDocument,
  YoutubeSource,
} from "../models/index.js";

// @desc    AI research on a topic
// @route   POST /api/ai/research-topic
export const aiResearchTopic = async (req, res, next) => {
  try {
    const { sessionId, topic } = req.body;

    // Validation
    if (!sessionId || !topic) {
      return res.status(400).json({
        success: false,
        message: "Please provide sessionId and topic",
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

    // Call AI
    const aiResult = await researchTopic(topic);

    // Build summary text to store in DB
    const aiSummary = JSON.stringify(aiResult);

    // Save to DB
    const topicRecord = await TopicResearch.create({
      session_id: sessionId,
      topic,
      ai_summary: aiSummary,
    });

    res.status(201).json({
      success: true,
      message: "Topic researched successfully",
      topicResearch: {
        id: topicRecord.id,
        session_id: topicRecord.session_id,
        topic: topicRecord.topic,
        overview: aiResult.overview,
        key_points: aiResult.key_points,
        important_insights: aiResult.important_insights,
        conclusion: aiResult.conclusion,
        created_at: topicRecord.created_at,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Summarize PDF extracted text
// @route   POST /api/ai/summarize-pdf
export const summarizePdf = async (req, res, next) => {
  try {
    const { documentId } = req.body;

    if (!documentId) {
      return res.status(400).json({
        success: false,
        message: "Please provide documentId",
      });
    }

    // Find document and verify ownership
    const document = await UploadedDocument.findByPk(documentId, {
      include: {
        model: ResearchSession,
        as: "session",
        attributes: ["id", "user_id"],
      },
    });

    if (!document || document.session.user_id !== req.user.id) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    if (!document.extracted_text) {
      return res.status(400).json({
        success: false,
        message: "No extracted text found for this document",
      });
    }

    // Call AI
    const aiResult = await summarizeText(document.extracted_text, "PDF document");

    res.status(200).json({
      success: true,
      message: "PDF summarized successfully",
      document: {
        id: document.id,
        file_name: document.file_name,
      },
      summary: aiResult.summary,
      key_points: aiResult.key_points,
      conclusion: aiResult.conclusion,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Summarize YouTube transcript
// @route   POST /api/ai/summarize-youtube
export const summarizeYoutube = async (req, res, next) => {
  try {
    const { youtubeId } = req.body;

    if (!youtubeId) {
      return res.status(400).json({
        success: false,
        message: "Please provide youtubeId",
      });
    }

    // Find YouTube source and verify ownership
    const youtubeSource = await YoutubeSource.findByPk(youtubeId, {
      include: {
        model: ResearchSession,
        as: "session",
        attributes: ["id", "user_id"],
      },
    });

    if (!youtubeSource || youtubeSource.session.user_id !== req.user.id) {
      return res.status(404).json({
        success: false,
        message: "YouTube source not found",
      });
    }

    if (!youtubeSource.transcript) {
      return res.status(400).json({
        success: false,
        message: "No transcript found for this video",
      });
    }

    // Call AI
    const aiResult = await summarizeText(youtubeSource.transcript, "YouTube video transcript");

    res.status(200).json({
      success: true,
      message: "YouTube transcript summarized successfully",
      youtubeSource: {
        id: youtubeSource.id,
        video_title: youtubeSource.video_title,
        video_url: youtubeSource.video_url,
      },
      summary: aiResult.summary,
      key_points: aiResult.key_points,
      conclusion: aiResult.conclusion,
    });
  } catch (error) {
    next(error);
  }
};
