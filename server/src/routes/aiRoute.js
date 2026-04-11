import { Router } from "express";
import {
  aiResearchTopic,
  summarizePdf,
  summarizeYoutube,
} from "../controllers/aiController.js";
import protect from "../middlewares/auth.js";

const router = Router();

router.post("/research-topic", protect, aiResearchTopic);
router.post("/summarize-pdf", protect, summarizePdf);
router.post("/summarize-youtube", protect, summarizeYoutube);

export default router;
