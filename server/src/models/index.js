import User from "./User.js";
import ResearchSession from "./ResearchSession.js";
import UploadedDocument from "./UploadedDocument.js";
import YoutubeSource from "./YoutubeSource.js";
import TopicResearch from "./TopicResearch.js";
import AiReport from "./AiReport.js";
import ChatMessage from "./ChatMessage.js";

// ──────────────── Associations ────────────────

// User ↔ ResearchSession
User.hasMany(ResearchSession, { foreignKey: "user_id", as: "sessions" });
ResearchSession.belongsTo(User, { foreignKey: "user_id", as: "user" });

// ResearchSession ↔ UploadedDocument
ResearchSession.hasMany(UploadedDocument, { foreignKey: "session_id", as: "documents" });
UploadedDocument.belongsTo(ResearchSession, { foreignKey: "session_id", as: "session" });

// ResearchSession ↔ YoutubeSource
ResearchSession.hasMany(YoutubeSource, { foreignKey: "session_id", as: "youtubeSources" });
YoutubeSource.belongsTo(ResearchSession, { foreignKey: "session_id", as: "session" });

// ResearchSession ↔ TopicResearch
ResearchSession.hasMany(TopicResearch, { foreignKey: "session_id", as: "topicResearches" });
TopicResearch.belongsTo(ResearchSession, { foreignKey: "session_id", as: "session" });

// ResearchSession ↔ AiReport
ResearchSession.hasMany(AiReport, { foreignKey: "session_id", as: "reports" });
AiReport.belongsTo(ResearchSession, { foreignKey: "session_id", as: "session" });

// ResearchSession ↔ ChatMessage
ResearchSession.hasMany(ChatMessage, { foreignKey: "session_id", as: "chatMessages" });
ChatMessage.belongsTo(ResearchSession, { foreignKey: "session_id", as: "session" });

export {
  User,
  ResearchSession,
  UploadedDocument,
  YoutubeSource,
  TopicResearch,
  AiReport,
  ChatMessage,
};
