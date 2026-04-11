import { Router } from "express";
import { askQuestion, getChatBySession } from "../controllers/chatController.js";
import protect from "../middlewares/auth.js";

const router = Router();

router.post("/ask", protect, askQuestion);
router.get("/session/:sessionId", protect, getChatBySession);

export default router;
