const fs = require("fs");
const pdf = require("pdf-parse");

async function extractTextFromPDF(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error(`PDF файл олдсонгүй: ${filePath}`);
  }

  const buffer = fs.readFileSync(filePath);
  const data = await pdf(buffer);

  if (!data.text || data.text.trim().length === 0) {
    throw new Error("PDF-с текст олдсонгүй. Scanned PDF байж болзошгүй.");
  }

  return data.text;
}

module.exports = { extractTextFromPDF };
