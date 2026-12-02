import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "../data");
const STORE_FILE = path.join(DATA_DIR, "interviews.json");

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

const loadData = () => {
  if (!fs.existsSync(STORE_FILE)) return { interviews: {}, resumes: {} };
  try {
    const raw = fs.readFileSync(STORE_FILE, "utf-8");
    return JSON.parse(raw);
  } catch {
    return { interviews: {}, resumes: {} };
  }
};

const persistData = (data) => {
  try {
    fs.writeFileSync(STORE_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to save data store:", err);
  }
};

export const store = {
  saveInterview(interview) {
    const data = loadData();
    data.interviews[interview.id] = interview;
    persistData(data);
    return interview;
  },

  getInterview(id) {
    const data = loadData();
    return data.interviews[id] || null;
  },

  updateInterview(id, updates) {
    const data = loadData();
    if (!data.interviews[id]) return null;
    data.interviews[id] = { ...data.interviews[id], ...updates, updatedAt: new Date().toISOString() };
    persistData(data);
    return data.interviews[id];
  },

  listInterviews() {
    const data = loadData();
    return Object.values(data.interviews).sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
  },

  saveResume(resume) {
    const data = loadData();
    data.resumes[resume.id] = resume;
    persistData(data);
    return resume;
  },

  getResume(id) {
    const data = loadData();
    return data.resumes[id] || null;
  }
};

export default store;
