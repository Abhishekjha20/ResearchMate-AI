import { Router } from "express";
import {
  uploadPdf,
  getPdfsBySession,
  getPdfById,
  deletePdf,
} from "../controllers/pdfController.js";
import protect from "../middlewares/auth.js";
import upload from "../config/multer.js";

const router = Router();

router.post("/upload", protect, upload.single("pdf"), uploadPdf);
router.get("/session/:sessionId", protect, getPdfsBySession);
router.get("/:id", protect, getPdfById);
router.delete("/delete/:id", protect, deletePdf);

export default router;
