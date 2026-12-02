import fs from "fs";
import pdfParse from "pdf-parse/lib/pdf-parse.js";

export const extractText = async (filePath) => {
  try {
    const buffer = fs.readFileSync(filePath);
    const parsed = await pdfParse(buffer);
    return (parsed.text || "").trim();
  } catch (err) {
    console.error("PDF extraction error:", err);
    throw new Error("Could not parse PDF. Ensure it is a valid text-based PDF.");
  }
};

export default extractText;
