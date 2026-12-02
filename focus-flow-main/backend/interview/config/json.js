export const parseLLMJson = (content) => {
  const raw = String(content || "")
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();
  const firstObj = raw.indexOf("{");
  const firstArr = raw.indexOf("[");
  const start = firstObj === -1 ? firstArr : firstArr === -1 ? firstObj : Math.min(firstObj, firstArr);
  const end = Math.max(raw.lastIndexOf("}"), raw.lastIndexOf("]"));
  if (start === -1 || end === -1) throw new Error("AI returned an invalid response format");
  try {
    return JSON.parse(raw.slice(start, end + 1));
  } catch {
    throw new Error("AI returned malformed JSON");
  }
};
