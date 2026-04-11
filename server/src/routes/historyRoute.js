import express from "express";
import protect from "../middlewares/auth.js";
import { getAllHistory, getSessionHistory, deleteSessionHistory } from "../controllers/historyController.js";

const router = express.Router();

router.get("/all", protect, getAllHistory);
router.get("/:sessionId", protect, getSessionHistory);
router.delete("/delete/:id", protect, deleteSessionHistory);

export default router;
