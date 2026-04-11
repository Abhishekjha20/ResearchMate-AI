import { Router } from "express";
import {
  createSession,
  getAllSessions,
  getSessionById,
  deleteSession,
} from "../controllers/researchController.js";
import protect from "../middlewares/auth.js";

const router = Router();

router.post("/create", protect, createSession);
router.get("/all", protect, getAllSessions);
router.get("/:id", protect, getSessionById);
router.delete("/delete/:id", protect, deleteSession);

export default router;
