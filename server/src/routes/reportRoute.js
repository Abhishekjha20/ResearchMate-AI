import express from "express";
import protect from "../middlewares/auth.js";
import { generate, getReportsBySession, getReportById, deleteReport } from "../controllers/reportController.js";

const router = express.Router();

router.post("/generate", protect, generate);
router.get("/session/:sessionId", protect, getReportsBySession);
router.get("/:id", protect, getReportById);
router.delete("/delete/:id", protect, deleteReport);

export default router;
