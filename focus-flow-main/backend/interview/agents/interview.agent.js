import { questionSelectorAgent } from "./questionSelector.agent.js";
import { evaluatorAgent } from "./evaluator.agent.js";
import { summaryAgent } from "./summary.agent.js";
import { codeAuditorAgent } from "./codeAuditor.agent.js";
import { resumeAgent } from "./resume.agent.js";

/**
 * Multi-Agent System (MAS) Interview Coordinator:
 * Orchestrates the specialized LangChain agents across the full interview lifecycle.
 */

// 1. Dynamic Question Selector Agent
export const generateQuestions = async (params) => {
  return await questionSelectorAgent(params);
};

// 2. Cognitive Flaw Diagnostician & Answer Evaluator Agent
export const evaluateAnswer = async (params) => {
  const evaluation = await evaluatorAgent(params);
  
  // If code was submitted, also run Code Auditor Agent
  if (params.code && params.code.trim().length > 10) {
    try {
      const codeAudit = await codeAuditorAgent({
        code: params.code,
        language: params.language || "javascript",
        problemContext: params.question
      });
      evaluation.codeAudit = codeAudit;
    } catch (e) {
      console.warn("[Orchestrator] Code audit skipped:", e.message);
    }
  }

  return evaluation;
};

// 3. Psychometric Competency & Executive Summary Agent
export const summarizeInterview = async (params) => {
  return await summaryAgent(params);
};

// 4. Resume Intelligence Agent
export { resumeAgent, codeAuditorAgent, questionSelectorAgent, evaluatorAgent, summaryAgent };

export default {
  generateQuestions,
  evaluateAnswer,
  summarizeInterview,
  resumeAgent,
  codeAuditorAgent,
  questionSelectorAgent,
  evaluatorAgent,
  summaryAgent
};
