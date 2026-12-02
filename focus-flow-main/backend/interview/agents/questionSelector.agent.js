import { SystemMessage, HumanMessage } from "@langchain/core/messages";
import getLLM from "../config/llm.js";
import { parseLLMJson } from "../config/json.js";
import questionBank from "./questionBank.js";

const shuffle = (items) => [...items].sort(() => Math.random() - 0.5);

const isBehavioral = (type) => type === "hr" || type === "behavioral";

const roleMatches = (entry, role) => {
  const normalizedRole = role.toLowerCase();
  if (entry.roles.includes("general")) return true;
  return entry.roles.some((tag) => normalizedRole.includes(tag));
};

const getQuestionPool = ({ role, type, difficulty }) => {
  const behavioral = isBehavioral(type);
  const candidates = questionBank.filter((entry) => {
    const isHrQuestion = entry.roles.includes("hr") || entry.roles.includes("behavioral");
    if (behavioral !== isHrQuestion) return false;
    if (!behavioral && !roleMatches(entry, role)) return false;
    return true;
  });
  const pool = candidates.length ? candidates : questionBank.filter((entry) =>
    behavioral
      ? entry.roles.includes("hr") || entry.roles.includes("behavioral")
      : !entry.roles.includes("hr") && !entry.roles.includes("behavioral")
  );
  // Start with the requested level, then use adjacent levels if the role pool is small.
  return shuffle(pool).sort((a, b) => Number(b.difficulty === difficulty) - Number(a.difficulty === difficulty));
};

const addPersonalizedPrompt = (questions, { role, skills = [], projects = [] }) => {
  const project = String(projects[0] || "a project on your resume").trim();
  const skill = String(skills[0] || role || "your technical stack").trim();
  const prompt = `Choose one concrete example from ${project}. What problem did you solve with ${skill}, what alternatives did you consider, and how did you measure the result?`;
  if (projects.length || skills.length) questions.push(prompt);
};

const selectFromBank = ({ role, type, difficulty, count, skills, projects }) => {
  const pool = shuffle(getQuestionPool({ role, type, difficulty }));
  const selected = [];
  const categories = new Set();

  // Prefer broad coverage across interview competencies before repeating a category.
  for (const entry of pool) {
    if (!categories.has(entry.category)) {
      selected.push(entry.question);
      categories.add(entry.category);
      if (selected.length === count) break;
    }
  }
  if (selected.length < count) {
    for (const entry of pool) {
      if (!selected.includes(entry.question)) selected.push(entry.question);
      if (selected.length === count) break;
    }
  }

  if (!isBehavioral(type) && selected.length < count) addPersonalizedPrompt(selected, { role, skills, projects });
  return selected.slice(0, count);
};

/** Selects high-signal prompts from a curated bank, optionally refining them with the LLM. */
export const questionSelectorAgent = async ({ role = "General Interview", type = "technical", difficulty = "medium", count = 6, skills = [], projects = [] }) => {
  const qCount = Math.min(10, Math.max(3, parseInt(count, 10) || 6));
  const curated = selectFromBank({ role, type, difficulty, count: qCount, skills, projects });
  const llm = getLLM();
  if (!llm) return curated;

  const system = `You are an experienced interviewer. Build a realistic interview set using the curated prompts supplied by the user context. When the role is General Interview, keep the questions broad and useful across software roles; do not assume a specialty. For a selected role, focus the questions on that role. Preserve practical depth, avoid trivia, and do not claim these are questions from a particular company. Return exactly ${qCount} distinct questions as a raw JSON array of strings. Do not include answers or commentary.`;
  const human = `Role: ${role}\nInterview type: ${type}\nDifficulty: ${difficulty}\nCandidate skills: ${skills.join(", ") || "not provided"}\nCandidate projects: ${projects.join("; ") || "not provided"}\n\nCurated question bank selection (use these as the grounding set):\n${JSON.stringify(curated)}\n\nReturn exactly ${qCount} interview questions. Keep the questions concrete and answerable in an interview.`;

  try {
    const res = await llm.invoke([new SystemMessage(system), new HumanMessage(human)]);
    const parsed = parseLLMJson(res.content);
    if (!Array.isArray(parsed)) return curated;
    const cleaned = [...new Set(parsed.map((q) => String(q).trim()).filter(Boolean))];
    // Never let a short or malformed model response create a shorter interview.
    return [...cleaned, ...curated.filter((q) => !cleaned.includes(q))].slice(0, qCount);
  } catch (err) {
    console.warn("[QuestionSelectorAgent] LLM generation failed; using curated question bank:", err.message);
    return curated;
  }
};

export default questionSelectorAgent;
