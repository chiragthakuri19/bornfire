import fs from "fs";
import crypto from "crypto";
import extractText from "../config/pdf.js";
import resumeAgent from "../agents/resume.agent.js";
import store from "../config/store.js";

const removeFile = (file) => {
  try {
    if (file?.path && fs.existsSync(file.path)) fs.unlinkSync(file.path);
  } catch (e) {
    console.error("Failed to delete upload file:", e.message);
  }
};

export const uploadResume = async (req, res) => {
  const file = req.file;
  try {
    let resumeText = "";

    if (file) {
      resumeText = await extractText(file.path);
    } else if (req.body?.text) {
      resumeText = String(req.body.text).trim();
    } else {
      return res.status(400).json({
        success: false,
        message: "Please upload a resume PDF file or provide resume text."
      });
    }

    if (resumeText.length < 20) {
      return res.status(422).json({
        success: false,
        message: "Could not read sufficient text from this resume. Please ensure it contains readable text."
      });
    }

    const parsedData = await resumeAgent(resumeText);
    const resumeId = crypto.randomUUID();

    const resumeRecord = {
      id: resumeId,
      fileName: file ? file.originalname : "Pasted Resume",
      extractedText: resumeText,
      ...parsedData,
      createdAt: new Date().toISOString()
    };

    store.saveResume(resumeRecord);

    return res.status(200).json({
      success: true,
      message: "Resume analyzed successfully",
      data: resumeRecord
    });
  } catch (error) {
    console.error("Upload Resume Error:", error);
    return res.status(500).json({ success: false, message: error.message });
  } finally {
    if (file) removeFile(file);
  }
};

export const getResume = async (req, res) => {
  try {
    const { id } = req.params;
    const resume = store.getResume(id);
    if (!resume) {
      return res.status(404).json({ success: false, message: "Resume not found" });
    }
    return res.status(200).json({ success: true, data: resume });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
