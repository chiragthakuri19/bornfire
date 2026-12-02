import express from "express";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import { uploadResume, getResume } from "../controllers/resume.controller.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const uploadDir = path.join(__dirname, "../uploads");

const upload = multer({
  dest: uploadDir,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype === "application/pdf" || file.originalname.toLowerCase().endsWith(".pdf")) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are supported"));
    }
  }
});

const router = express.Router();

router.post("/upload", upload.single("resume"), uploadResume);
router.get("/:id", getResume);

export default router;
