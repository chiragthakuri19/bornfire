import { SystemMessage, HumanMessage } from "@langchain/core/messages";
import getLLM from "../config/llm.js";
import { parseLLMJson } from "../config/json.js";

/**
 * Diagnostic Heuristic Evaluator
 */
const diagnoseFlawsHeuristic = ({ question, answer, code = "" }) => {
  const words = (answer || "").trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const lowerAns = (answer || "").toLowerCase();
  const lowerQ = (question || "").toLowerCase();

  const flaws = [];
  const improvements = [];

  // Depth & Length Analysis
  if (wordCount < 15) {
    flaws.push("Answer is overly brief and lacks technical depth or justification.");
    improvements.push("Elaborate with concrete technical definitions and architecture context.");
  } else if (wordCount > 150) {
    flaws.push("Answer tends to ramble without a structured executive summary.");
    improvements.push("Structure answers using the 'Definition -> Mechanism -> Trade-offs' hierarchy.");
  }

  // Code or Syntax Check
  if (!code && (lowerQ.includes("code") || lowerQ.includes("implement") || lowerQ.includes("function"))) {
    flaws.push("Question invited technical implementation but no code snippet was provided.");
    improvements.push("Include a concise pseudo-code or production snippet in the Code Editor.");
  }

  // Edge cases & Trade-offs
  if (!lowerAns.includes("because") && !lowerAns.includes("trade-off") && !lowerAns.includes("however") && !lowerAns.includes("performance")) {
    flaws.push("Did not address architectural trade-offs, edge cases, or performance implications.");
    improvements.push("Always mention trade-offs (e.g. latency vs consistency, memory vs CPU).");
  }

  // Compute Rubric Scores
  let base = 75;
  if (wordCount >= 25) base += 8;
  if (wordCount >= 50) base += 5;
  if (code) base += 6;
  if (flaws.length > 2) base -= 10;
  base = Math.min(94, Math.max(55, base));

  const score = base;
  const clarity = Math.min(96, Math.max(60, wordCount > 20 ? base + 2 : base - 8));
  const relevance = Math.min(96, Math.max(60, base + 4));
  const communication = Math.min(96, Math.max(60, base - 1));

  return {
    score,
    clarity,
    relevance,
    communication,
    flaws: flaws.length ? flaws : ["Could provide deeper low-level runtime details."],
    feedback: `Good technical grasp. ${flaws[0] || "To improve, deepen your explanation with concrete edge cases and system trade-offs."}`,
    improvedAnswer: `A strong answer directly defines the core principle, explains the low-level mechanism, and discusses real-world production trade-offs with concrete examples.`,
    suggestedImprovements: [
      "Explain with concrete code or architectural examples.",
      "Define key technical terms explicitly before expanding.",
      "Cover system failure modes and edge cases."
    ]
  };
};

/**
 * Interview Flaw Diagnostician Agent:
 * Analyzes candidate answers, identifies exact conceptual flaws and communication antipatterns,
 * scores on 4 distinct metrics, and specifies where and how the candidate must improve.
 */
export const evaluatorAgent = async ({ role, type = "technical", question, answer, code = "" }) => {
  const llm = getLLM();
  if (!llm) {
    return diagnoseFlawsHeuristic({ question, answer, code });
  }

  const system = `You are an elite Principal Technical Interviewer and Cognitive Flaw Diagnostician.
Your job is to objectively analyze the candidate's response to the given question, pinpoint their technical flaws and blind spots, and diagnose exactly where and how they must improve.

CRITICAL INSTRUCTIONS:
1. Identify specific flaws: misconceptions, missed edge cases, shallow reasoning, or lack of architectural depth.
2. Score on 4 metrics on a scale of 0 to 100:
   - "score": Overall quality score (0-100)
   - "clarity": Coherence, conciseness, and structural clarity (0-100)
   - "relevance": Direct alignment with what the question demanded (0-100)
   - "communication": Professional engineering articulation and terminology (0-100)
3. "flaws": Array of 2-3 specific technical or communication mistakes made by the candidate.
4. "feedback": Direct, constructive diagnosis explaining where they were correct and what was missing.
5. "improvedAnswer": An exemplary senior-level model response (under 100 words).
6. "suggestedImprovements": 3 clear bullet points telling the candidate exactly what skills/topics to improve.

Return JSON ONLY matching this format:
{
  "score": number,
  "clarity": number,
  "relevance": number,
  "communication": number,
  "flaws": string[],
  "feedback": string,
  "improvedAnswer": string,
  "suggestedImprovements": string[]
}
Raw JSON only. No markdown.`;

  const human = `Role: ${role} (${type})
Question: ${question}
Candidate Answer: ${answer || "No verbal/written response"}
${code ? `Candidate Code:\n${code}` : "No code submitted."}`;

  try {
    const res = await llm.invoke([
      new SystemMessage(system),
      new HumanMessage(human)
    ]);
    const data = parseLLMJson(res.content);
    return {
      score: Math.min(100, Math.max(0, Number(data.score) || 80)),
      clarity: Math.min(100, Math.max(0, Number(data.clarity) || 80)),
      relevance: Math.min(100, Math.max(0, Number(data.relevance) || 82)),
      communication: Math.min(100, Math.max(0, Number(data.communication) || 82)),
      flaws: Array.isArray(data.flaws) && data.flaws.length ? data.flaws : ["Omitted discussion of runtime complexity and edge cases."],
      feedback: String(data.feedback || "Good conceptual demonstration with room for deeper edge case analysis."),
      improvedAnswer: String(data.improvedAnswer || ""),
      suggestedImprovements: Array.isArray(data.suggestedImprovements) && data.suggestedImprovements.length
        ? data.suggestedImprovements
        : ["Explain with examples.", "Define key terms.", "Cover edge cases."]
    };
  } catch (err) {
    console.warn("[EvaluatorAgent] LLM answer diagnosis failed, using heuristic engine:", err.message);
    return diagnoseFlawsHeuristic({ question, answer, code });
  }
};

export default evaluatorAgent;
