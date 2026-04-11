import { Router } from "express";
import {
  analyzeYoutube,
  getYoutubeBySession,
  getYoutubeById,
  deleteYoutube,
} from "../controllers/youtubeController.js";
import protect from "../middlewares/auth.js";

const router = Router();

router.post("/analyze", protect, analyzeYoutube);
router.get("/session/:sessionId", protect, getYoutubeBySession);
router.get("/:id", protect, getYoutubeById);
router.delete("/delete/:id", protect, deleteYoutube);

export default router;
