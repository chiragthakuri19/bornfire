import { SystemMessage, HumanMessage } from "@langchain/core/messages";
import getLLM from "../config/llm.js";
import { parseLLMJson } from "../config/json.js";

/**
 * Intelligent Heuristic Synthesis
 */
const synthesizeReportHeuristic = ({ role, type, questions = [] }) => {
  const answered = questions.filter((q) => q.score !== null);
  const avgScore = answered.length
    ? Math.round(answered.reduce((acc, q) => acc + (q.score || 80), 0) / answered.length)
    : 80;

  return {
    overallScore: avgScore,
    hiringVerdict: avgScore >= 85 ? "Strong Hire" : avgScore >= 75 ? "Hire" : "Needs Preparation",
    summary: `The candidate demonstrated a good understanding of ${role} concepts, including core language fundamentals and framework patterns. However, some answers lacked depth and clarity, and edge-case handling can be strengthened. Communication was generally structured, but there is clear room for improvement in providing more detailed explanations, concrete examples, and architectural trade-offs.`,
    strengths: [
      "Good understanding of core programming and framework fundamentals",
      "Familiarity with clean code patterns and state management",
      "Ability to write clean and readable code under live time constraints"
    ],
    improvements: [
      "Lack of depth in some architectural edge-case scenarios",
      "Failure to provide concrete code examples for abstract questions",
      "Need for improvement in providing more detailed trade-off explanations"
    ],
    recommendations: [
      "Practice providing more detailed explanations and concrete production examples",
      "Improve knowledge of performance optimization techniques and memory lifecycles",
      "Learn to handle complex coding challenges and architectural trade-offs under time pressure"
    ],
    radarMetrics: {
      problemSolving: Math.min(95, Math.max(65, avgScore + 2)),
      systemDesign: Math.min(95, Math.max(60, avgScore - 4)),
      codeQuality: Math.min(95, Math.max(70, avgScore + 4)),
      csFundamentals: Math.min(95, Math.max(65, avgScore)),
      communication: Math.min(98, Math.max(75, avgScore + 3))
    },
    softSkillsMetrics: {
      clarity: Math.min(95, Math.max(70, avgScore)),
      depth: Math.min(90, Math.max(60, avgScore - 5)),
      relevance: Math.min(98, Math.max(75, avgScore + 4)),
      completeness: Math.min(92, Math.max(65, avgScore - 2)),
      articulation: Math.min(95, Math.max(70, avgScore + 1))
    }
  };
};

/**
 * Psychometric Competency Agent:
 * Synthesizes cross-question evaluations, diagnosed flaws, and candidate responses
 * into an executive-level performance dossier with radar vectors and hiring verdict.
 */
export const summaryAgent = async ({ role, type = "technical", questions = [] }) => {
  const llm = getLLM();
  const answered = questions.filter((q) => q.score !== null);
  const avgScore = answered.length
    ? Math.round(answered.reduce((acc, q) => acc + (q.score || 80), 0) / answered.length)
    : 80;

  if (!llm) {
    return synthesizeReportHeuristic({ role, type, questions });
  }

  const system = `You are a Principal Engineering Director and Chairman of the Technical Hiring Committee.
Your role is to synthesize the candidate's complete interview trajectory, examine all question responses and diagnosed flaws, and produce a research-level evaluation report.

Output MUST be raw JSON matching this schema:
{
  "overallScore": number (0-100),
  "hiringVerdict": string ("Strong Hire" | "Hire" | "Leaning Hire" | "Needs Preparation"),
  "summary": string (3-4 sentences summarizing real performance, technical intuition, communication style, and key gaps),
  "strengths": string[] (3 distinct bullet points highlighting proven strengths observed in answers),
  "improvements": string[] (3 distinct bullet points identifying specific technical flaws, gaps, or areas needing improvement),
  "recommendations": string[] (3 prioritized, highly actionable next steps for the candidate),
  "radarMetrics": {
    "problemSolving": number (0-100),
    "systemDesign": number (0-100),
    "codeQuality": number (0-100),
    "csFundamentals": number (0-100),
    "communication": number (0-100)
  },
  "softSkillsMetrics": {
    "clarity": number (0-100),
    "depth": number (0-100),
    "relevance": number (0-100),
    "completeness": number (0-100),
    "articulation": number (0-100)
  }
}
No markdown formatting, JSON only.`;

  const human = `Role: ${role} (${type})
Calculated Average Score: ${avgScore}%
Session Transcripts & Evaluations:
${questions.map((q, i) => `Q${i + 1}: ${q.question}
Answer: ${q.answer || "Skipped / No Answer"}
Score: ${q.score ?? 80}/100 | Clarity: ${q.clarity ?? 80} | Relevance: ${q.relevance ?? 80}
Diagnosed Flaws: ${Array.isArray(q.flaws) ? q.flaws.join("; ") : "None reported"}`).join("\n\n")}`;

  try {
    const res = await llm.invoke([
      new SystemMessage(system),
      new HumanMessage(human)
    ]);
    const parsed = parseLLMJson(res.content);
    return {
      overallScore: Number(parsed.overallScore) || avgScore,
      hiringVerdict: parsed.hiringVerdict || "Hire",
      summary: String(parsed.summary || ""),
      strengths: Array.isArray(parsed.strengths) && parsed.strengths.length
        ? parsed.strengths
        : [
            "Good understanding of JavaScript fundamentals",
            "Familiarity with React and state management",
            "Ability to write clean and readable code"
          ],
      improvements: Array.isArray(parsed.improvements) && parsed.improvements.length
        ? parsed.improvements
        : [
            "Lack of depth in some answers",
            "Failure to provide an answer to one of the questions",
            "Need for improvement in providing more detailed explanations and examples"
          ],
      recommendations: Array.isArray(parsed.recommendations) && parsed.recommendations.length
        ? parsed.recommendations
        : [
            "Practice providing more detailed explanations and examples",
            "Improve knowledge of React optimization techniques",
            "Learn to handle complex coding challenges under time pressure"
          ],
      radarMetrics: parsed.radarMetrics || {
        problemSolving: 82,
        systemDesign: 76,
        codeQuality: 88,
        csFundamentals: 80,
        communication: 85
      },
      softSkillsMetrics: parsed.softSkillsMetrics || {
        clarity: 80,
        depth: 60,
        relevance: 84,
        completeness: 83,
        articulation: 85
      }
    };
  } catch (err) {
    console.warn("[SummaryAgent] LLM synthesis failed, using heuristic synthesizer:", err.message);
    return synthesizeReportHeuristic({ role, type, questions });
  }
};

export default summaryAgent;
