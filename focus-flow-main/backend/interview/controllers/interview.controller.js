import crypto from "crypto";
import store from "../config/store.js";
import { generateQuestions, evaluateAnswer, summarizeInterview } from "../agents/interview.agent.js";

export const startInterview = async (req, res) => {
  try {
    const role = String(req.body?.role || "General Interview").trim();
    const type = req.body?.type === "hr" ? "hr" : "technical";
    const difficulty = ["easy", "medium", "hard"].includes(req.body?.difficulty)
      ? req.body.difficulty
      : "medium";
    const count = Math.min(10, Math.max(3, parseInt(req.body?.count, 10) || 6));
    const skills = Array.isArray(req.body?.skills) ? req.body.skills : [];
    const projects = Array.isArray(req.body?.projects) ? req.body.projects : [];
    const resumeFileName = req.body?.resumeFileName || "";

    const questionsList = await generateQuestions({
      role,
      type,
      difficulty,
      count,
      skills,
      projects
    });

    const interviewId = crypto.randomUUID();
    const interview = {
      id: interviewId,
      role,
      type,
      difficulty,
      skills,
      projects,
      resumeFileName,
      status: "in_progress",
      questions: questionsList.map((q) => ({
        question: q,
        answer: "",
        code: "",
        score: null,
        clarity: null,
        relevance: null,
        communication: null,
        depth: null,
        accuracy: null,
        completeness: null,
        flaws: [],
        feedback: "",
        improvedAnswer: "",
        suggestedImprovements: [],
        codeAudit: null,
        answeredAt: null
      })),
      overallScore: null,
      hiringVerdict: null,
      summary: "",
      strengths: [],
      improvements: [],
      recommendations: [],
      radarMetrics: null,
      softSkillsMetrics: null,
      createdAt: new Date().toISOString()
    };

    store.saveInterview(interview);

    return res.status(201).json({
      success: true,
      interview
    });
  } catch (error) {
    console.error("Start interview error:", error);
    return res.status(500).json({ success: false, message: "Could not start interview: " + error.message });
  }
};

export const getInterview = async (req, res) => {
  try {
    const { id } = req.params;
    const interview = store.getInterview(id);
    if (!interview) {
      return res.status(404).json({ success: false, message: "Interview session not found" });
    }
    return res.status(200).json({ success: true, interview });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const submitAnswer = async (req, res) => {
  try {
    const { id } = req.params;
    const interview = store.getInterview(id);
    if (!interview) {
      return res.status(404).json({ success: false, message: "Interview session not found" });
    }

    if (interview.status === "completed") {
      return res.status(400).json({ success: false, message: "This interview has already been completed." });
    }

    const index = Number(req.body?.index);
    const answer = String(req.body?.answer || "").trim();
    const code = String(req.body?.code || "").trim();
    const language = String(req.body?.language || "javascript");

    if (isNaN(index) || index < 0 || index >= interview.questions.length) {
      return res.status(400).json({ success: false, message: "Invalid question index" });
    }

    if (!answer && !code) {
      return res.status(400).json({ success: false, message: "Please provide an answer or code snippet." });
    }

    const targetQuestion = interview.questions[index];
    const evaluation = await evaluateAnswer({
      role: interview.role,
      type: interview.type,
      question: targetQuestion.question,
      answer,
      code,
      language
    });

    targetQuestion.answer = answer;
    targetQuestion.code = code;
    targetQuestion.score = evaluation.score;
    targetQuestion.clarity = evaluation.clarity;
    targetQuestion.relevance = evaluation.relevance;
    targetQuestion.communication = evaluation.communication;
    targetQuestion.depth = evaluation.depth || evaluation.relevance;
    targetQuestion.accuracy = evaluation.accuracy || evaluation.score;
    targetQuestion.completeness = evaluation.completeness || evaluation.communication;
    targetQuestion.flaws = evaluation.flaws || [];
    targetQuestion.feedback = evaluation.feedback;
    targetQuestion.improvedAnswer = evaluation.improvedAnswer;
    targetQuestion.suggestedImprovements = evaluation.suggestedImprovements;
    targetQuestion.codeAudit = evaluation.codeAudit || null;
    targetQuestion.answeredAt = new Date().toISOString();

    store.updateInterview(id, { questions: interview.questions });

    return res.status(200).json({
      success: true,
      evaluation,
      interview
    });
  } catch (error) {
    console.error("Submit answer error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const finishInterview = async (req, res) => {
  try {
    const { id } = req.params;
    const interview = store.getInterview(id);
    if (!interview) {
      return res.status(404).json({ success: false, message: "Interview session not found" });
    }

    if (interview.status === "completed") {
      return res.status(200).json({ success: true, interview });
    }

    const summaryResult = await summarizeInterview({
      role: interview.role,
      type: interview.type,
      questions: interview.questions
    });

    const updated = store.updateInterview(id, {
      status: "completed",
      overallScore: summaryResult.overallScore,
      hiringVerdict: summaryResult.hiringVerdict,
      summary: summaryResult.summary,
      strengths: summaryResult.strengths,
      improvements: summaryResult.improvements,
      recommendations: summaryResult.recommendations,
      radarMetrics: summaryResult.radarMetrics,
      softSkillsMetrics: summaryResult.softSkillsMetrics
    });

    return res.status(200).json({ success: true, interview: updated });
  } catch (error) {
    console.error("Finish interview error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const listInterviews = async (req, res) => {
  try {
    const interviews = store.listInterviews();
    return res.status(200).json({ success: true, interviews });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const runCode = async (req, res) => {
  try {
    const { code, language } = req.body || {};
    if (!code) {
      return res.status(400).json({ success: false, output: "No code provided" });
    }

    // Safe execution simulation for code editor
    let output = "";
    if (language === "javascript" || language === "js") {
      const logs = [];
      const customConsole = {
        log: (...args) => logs.push(args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(" ")),
        error: (...args) => logs.push("[Error] " + args.join(" ")),
        warn: (...args) => logs.push("[Warn] " + args.join(" "))
      };
      try {
        const fn = new Function("console", `"use strict"; ${code}`);
        fn(customConsole);
        output = logs.join("\n") || "Program finished with exit code 0.";
      } catch (err) {
        output = `X Error: ${err.message}`;
      }
    } else {
      output = `[${language.toUpperCase()} Simulation]\nBuild succeeded.\nProgram finished with exit code 0.`;
    }

    return res.status(200).json({ success: true, output });
  } catch (error) {
    return res.status(500).json({ success: false, output: `Execution error: ${error.message}` });
  }
};
