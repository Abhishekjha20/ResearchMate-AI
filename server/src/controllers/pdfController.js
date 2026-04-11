import fs from "fs";
import pdfParse from "pdf-parse";
import { UploadedDocument, ResearchSession } from "../models/index.js";

// @desc    Upload PDF, extract text, save to DB
// @route   POST /api/pdf/upload
export const uploadPdf = async (req, res, next) => {
  try {
    const { session_id } = req.body;

    // Validate session_id
    if (!session_id) {
      // Remove uploaded file if validation fails
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(400).json({
        success: false,
        message: "Please provide session_id",
      });
    }

    // Check file was uploaded
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Please upload a PDF file",
      });
    }

    // Verify session belongs to logged-in user
    const session = await ResearchSession.findOne({
      where: { id: session_id, user_id: req.user.id },
    });

    if (!session) {
      fs.unlinkSync(req.file.path);
      return res.status(404).json({
        success: false,
        message: "Research session not found",
      });
    }

    // Extract text from PDF
    const pdfBuffer = fs.readFileSync(req.file.path);
    const pdfData = await pdfParse(pdfBuffer);
    const extractedText = pdfData.text;

    // Save to DB
    const document = await UploadedDocument.create({
      session_id,
      file_name: req.file.originalname,
      file_path: req.file.path,
      extracted_text: extractedText,
    });

    res.status(201).json({
      success: true,
      message: "PDF uploaded and text extracted successfully",
      document: {
        id: document.id,
        session_id: document.session_id,
        file_name: document.file_name,
        file_path: document.file_path,
        text_length: extractedText.length,
        created_at: document.created_at,
      },
    });
  } catch (error) {
    // Clean up file on error
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    next(error);
  }
};

// @desc    Get all PDFs for a session
// @route   GET /api/pdf/session/:sessionId
export const getPdfsBySession = async (req, res, next) => {
  try {
    // Verify session belongs to user
    const session = await ResearchSession.findOne({
      where: { id: req.params.sessionId, user_id: req.user.id },
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        message: "Research session not found",
      });
    }

    const documents = await UploadedDocument.findAll({
      where: { session_id: req.params.sessionId },
      attributes: { exclude: ["extracted_text"] },
      order: [["created_at", "DESC"]],
    });

    res.status(200).json({
      success: true,
      count: documents.length,
      documents,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single PDF with extracted text
// @route   GET /api/pdf/:id
export const getPdfById = async (req, res, next) => {
  try {
    const document = await UploadedDocument.findByPk(req.params.id, {
      include: {
        model: ResearchSession,
        as: "session",
        attributes: ["id", "user_id"],
      },
    });

    if (!document || document.session.user_id !== req.user.id) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    res.status(200).json({
      success: true,
      document,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a PDF record and file
// @route   DELETE /api/pdf/delete/:id
export const deletePdf = async (req, res, next) => {
  try {
    const document = await UploadedDocument.findByPk(req.params.id, {
      include: {
        model: ResearchSession,
        as: "session",
        attributes: ["id", "user_id"],
      },
    });

    if (!document || document.session.user_id !== req.user.id) {
      return res.status(404).json({
        success: false,
        message: "Document not found",
      });
    }

    // Delete physical file
    if (fs.existsSync(document.file_path)) {
      fs.unlinkSync(document.file_path);
    }

    await document.destroy();

    res.status(200).json({
      success: true,
      message: "PDF deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};
