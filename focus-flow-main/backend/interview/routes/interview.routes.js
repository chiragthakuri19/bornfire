import express from "express";
import {
  startInterview,
  getInterview,
  submitAnswer,
  finishInterview,
  listInterviews,
  runCode
} from "../controllers/interview.controller.js";

const router = express.Router();

router.post("/start", startInterview);
router.get("/list", listInterviews);
router.get("/:id", getInterview);
router.post("/:id/answer", submitAnswer);
router.post("/:id/finish", finishInterview);
router.post("/run-code", runCode);

export default router;
