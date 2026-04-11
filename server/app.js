import express from "express";
import cors from "cors";
import morgan from "morgan";
import multer from "multer";
import healthRoute from "./src/routes/healthRoute.js";
import authRoute from "./src/routes/authRoute.js";
import researchRoute from "./src/routes/researchRoute.js";
import pdfRoute from "./src/routes/pdfRoute.js";
import youtubeRoute from "./src/routes/youtubeRoute.js";
import aiRoute from "./src/routes/aiRoute.js";
import chatRoute from "./src/routes/chatRoute.js";
import reportRoute from "./src/routes/reportRoute.js";
import historyRoute from "./src/routes/historyRoute.js";
import errorHandler from "./src/middlewares/errorHandler.js";

const app = express();

// ──────────────── Middleware ────────────────
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// ──────────────── Routes ────────────────
app.use("/api/health", healthRoute);
app.use("/api/auth", authRoute);
app.use("/api/research", researchRoute);
app.use("/api/pdf", pdfRoute);
app.use("/api/youtube", youtubeRoute);
app.use("/api/ai", aiRoute);
app.use("/api/chat", chatRoute);
app.use("/api/report", reportRoute);
app.use("/api/history", historyRoute);

// ──────────────── 404 Handler ────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
});

// ──────────────── Multer Error Handler ────────────────
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ success: false, message: "File size exceeds 10MB limit" });
    }
    return res.status(400).json({ success: false, message: err.message });
  }
  if (err.message === "Only PDF files are allowed") {
    return res.status(400).json({ success: false, message: err.message });
  }
  next(err);
});

// ──────────────── Error Handler ────────────────
app.use(errorHandler);

export default app;
