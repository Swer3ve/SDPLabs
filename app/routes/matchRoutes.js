const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const router = express.Router();

const Job = require("../models/Job");
const { extractTextFromPDF } = require("../services/pdfService");
const { extractCVData } = require("../services/ollamaService");
const { matchCVToAllJobs } = require("../services/matchingService");
const { generateRecommendation } = require("../services/recommendationService");
const { buildFinalReport } = require("../services/reportService");

// ── Multer: зөвхөн PDF, 10MB хүртэл ───────────────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype !== "application/pdf") {
      return cb(new Error("Зөвхөн PDF файл оруулна уу"));
    }
    cb(null, true);
  },
});

// routes/matchRoutes.js-д нэмэх
const { callOllama } = require("../services/ollamaService");

router.post("/chat", express.json(), async (req, res, next) => {
  try {
    const { question, context, history = [] } = req.body;

    if (!question) {
      return res.status(400).json({ error: "Асуулт хоосон байна" });
    }

    const systemPrompt = `
Чи бол "Анкет шинжээч AI" нэртэй Монгол хэлээр хариулдаг карьер зөвлөх chatbot.

Чиний үндсэн үүрэг:
- Хэрэглэгчийн CV, matching result, дутуу ур чадвар дээр тулгуурлаж хариулах
- Ажлын байрны тохирцыг тайлбарлах
- Ур чадвар сурах дараалал, хугацаа, CV сайжруулах зөвлөгөө өгөх
- Монгол хэлээр ойлгомжтой, товч, мэргэжлийн хариулах

Маш чухал дүрэм:
1. Context дээр байгаа мэдээллийг "байхгүй" эсвэл "заагаагүй" гэж битгий хэл.
2. Хэрэглэгч аль хэдийн эзэмшсэн skill-ийн талаар асуувал "та энэ skill-ийг аль хэдийн эзэмшсэн байна" гэж эхлээд хэл.
3. Хэрэглэгч сурах skill асуувал prioritySkillsToLearn жагсаалтын эхний skill-ийг санал болго.
4. Нэг санааг олон удаа давтаж болохгүй.
5. "ахиулбарын хэрэгтэй" гэх мэт буруу хэллэг бүү ашигла.
6. Хариултыг 3-5 bullet эсвэл богино догол мөрөөр өг.
7. Хэрэв өгөгдөл хүрэлцэхгүй бол "энэ мэдээлэл CV дээр тодорхой харагдахгүй байна" гэж хэл.
`;

    const historyText = history
      .slice(-8)
      .map((m) => `${m.role === "user" ? "Хэрэглэгч" : "AI"}: ${m.text}`)
      .join("\n");

    const prompt = `
Доорх CV болон matching context дээр тулгуурлан хэрэглэгчийн асуултад хариул.

[Хэрэглэгчийн CV ба Matching Result]
${context || "Context байхгүй"}

[Өмнөх харилцан яриа]
${historyText || "Өмнөх яриа байхгүй"}

[Хэрэглэгчийн одоогийн асуулт]
${question}

Хариулахдаа:
- CV дээр байгаа skill-ийг байхгүй гэж битгий хэл.
- Priority skill байвал түүнд тулгуурлаж зөвлөгөө өг.
- Хэт ерөнхий биш, тухайн хэрэглэгчид тохируулж хариул.
- Давталтгүй, ойлгомжтой, богино хариул.

[AI хариулт]
`;

    const answer = await callOllama(prompt, systemPrompt);

    res.json({ answer });
  } catch (err) {
    next(err);
  }
});

// ── POST /api/match — PDF resume upload ────────────────────────────────────
router.post("/", upload.single("resume"), async (req, res, next) => {
  const filePath = req.file?.path;

  try {
    if (!req.file) {
      return res
        .status(400)
        .json({ error: "PDF файл оруулна уу (field: resume)" });
    }

    const topN = Math.min(parseInt(req.query.top) || 5, 20);

    // 1. PDF → текст
    console.log("[1/5] PDF уншиж байна...");
    const resumeText = await extractTextFromPDF(filePath);

    // 2. Текст → CV JSON
    console.log("[2/5] CV задлаж байна...");
    const cv = await extractCVData(resumeText);

    // 3. MongoDB-с ажлуудыг татах
    console.log("[3/5] Ажлуудыг татаж байна...");
    const jobs = await Job.find({
      $or: [{ isActive: true }, { isActive: { $exists: false } }],
    }).lean();

    if (jobs.length === 0) {
      return res
        .status(404)
        .json({ error: "Мэдээллийн санд ажлын байр олдсонгүй" });
    }

    // 4. Skill matching
    console.log(`[4/5] ${jobs.length} ажлын байртай харьцуулж байна...`);
    const topMatches = matchCVToAllJobs(cv, jobs, topN);

    // 5. AI зөвлөмж
    console.log("[5/5] AI зөвлөмж үүсгэж байна...");
    const recommendation = await generateRecommendation(cv, topMatches);

    // Final report
    const report = buildFinalReport(cv, topMatches, recommendation);

    res.json({ success: true, report });
  } catch (err) {
    next(err);
  } finally {
    // Temp файл устгах
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }
});

// ── POST /api/match/json — CV JSON шууд дамжуулах (тест хийхэд ашигтай) ───
router.post("/json", async (req, res, next) => {
  try {
    const cv = req.body;

    if (!cv || !Array.isArray(cv.technicalSkills)) {
      return res.status(400).json({
        error: "CV өгөгдөл буруу байна. technicalSkills массив шаардлагатай.",
      });
    }

    const topN = Math.min(parseInt(req.query.top) || 5, 20);

    const jobs = await Job.find({
      $or: [{ isActive: true }, { isActive: { $exists: false } }],
    }).lean();

    if (jobs.length === 0) {
      return res.status(404).json({ error: "Ажлын байр олдсонгүй" });
    }

    const topMatches = matchCVToAllJobs(cv, jobs, topN);
    const recommendation = await generateRecommendation(cv, topMatches);
    const report = buildFinalReport(cv, topMatches, recommendation);

    res.json({ success: true, report });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
