import { YoutubeTranscript } from "youtube-transcript/dist/youtube-transcript.esm.js";
import { YoutubeSource, ResearchSession } from "../models/index.js";

// Helper: extract video ID from URL
const extractVideoId = (url) => {
  const regex = /(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?/\s]{11})/;
  const match = url.match(regex);
  return match ? match[1] : null;
};

// @desc    Analyze YouTube video — fetch transcript and save
// @route   POST /api/youtube/analyze
export const analyzeYoutube = async (req, res, next) => {
  try {
    const { session_id, video_url } = req.body;

    // Validation
    if (!session_id || !video_url) {
      return res.status(400).json({
        success: false,
        message: "Please provide session_id and video_url",
      });
    }

    const videoId = extractVideoId(video_url);
    if (!videoId) {
      return res.status(400).json({
        success: false,
        message: "Invalid YouTube URL",
      });
    }

    // Verify session belongs to user
    const session = await ResearchSession.findOne({
      where: { id: session_id, user_id: req.user.id },
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Research session not found",
      });
    }

    // Fetch transcript
    let transcriptData;
    try {
      transcriptData = await YoutubeTranscript.fetchTranscript(videoId);
    } catch (err) {
      return res.status(400).json({
        success: false,
        message: "Could not fetch transcript. It may be disabled or unavailable for this video.",
      });
    }

    // Combine transcript segments into one string
    const transcript = transcriptData.map((item) => item.text).join(" ");

    // Try to get video title from YouTube page
    let videoTitle = null;
    try {
      const response = await fetch(`https://www.youtube.com/watch?v=${videoId}`);
      const html = await response.text();
      const titleMatch = html.match(/<title>([^<]*)<\/title>/);
      if (titleMatch) {
        videoTitle = titleMatch[1].replace(" - YouTube", "").trim();
      }
    } catch {
      // Title is optional, ignore errors
    }

    // Save to DB
    const youtubeSource = await YoutubeSource.create({
      session_id,
      video_url,
      video_title: videoTitle,
      transcript,
    });

    res.status(201).json({
      success: true,
      message: "YouTube video analyzed successfully",
      youtubeSource: {
        id: youtubeSource.id,
        session_id: youtubeSource.session_id,
        video_url: youtubeSource.video_url,
        video_title: youtubeSource.video_title,
        transcript_length: transcript.length,
        created_at: youtubeSource.created_at,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all YouTube sources for a session
// @route   GET /api/youtube/session/:sessionId
export const getYoutubeBySession = async (req, res, next) => {
  try {
    const session = await ResearchSession.findOne({
      where: { id: req.params.sessionId, user_id: req.user.id },
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Research session not found",
      });
    }

    const youtubeSources = await YoutubeSource.findAll({
      where: { session_id: req.params.sessionId },
      attributes: { exclude: ["transcript"] },
      order: [["created_at", "DESC"]],
    });

    res.status(200).json({
      success: true,
      count: youtubeSources.length,
      youtubeSources,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single YouTube source with transcript
// @route   GET /api/youtube/:id
export const getYoutubeById = async (req, res, next) => {
  try {
    const youtubeSource = await YoutubeSource.findByPk(req.params.id, {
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

    res.status(200).json({
      success: true,
      youtubeSource,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a YouTube source
// @route   DELETE /api/youtube/delete/:id
export const deleteYoutube = async (req, res, next) => {
  try {
    const youtubeSource = await YoutubeSource.findByPk(req.params.id, {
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

    await youtubeSource.destroy();

    res.status(200).json({
      success: true,
      message: "YouTube source deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
