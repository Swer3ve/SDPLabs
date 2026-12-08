const { callOllama, parseJSONFromLLM } = require("./ollamaService");

async function generateRecommendation(cv, topMatches) {
  const best = topMatches[0];
  const allMissingTech = [
    ...new Set(topMatches.flatMap((j) => j.missingTechnical || [])),
  ];

  const systemPrompt = `Чи мэргэжлийн карьерын зөвлөх AI юм.
ЧУХАЛ: Бүх хариултыг ЗӨВХӨН МОНГОЛ ХЭЛЭЭР бич. Англи үг хэрэглэхийг ХОРИГЛОНО.
Техник нэрс (Python, React, Node.js гэх мэт) болон компанийн нэрийг л Англиар үлдээж болно.
Практик, тодорхой, урам өгсөн зөвлөгөө өг.
ONLY raw JSON output, no markdown, no explanation.`;

  const prompt = `Энэ нэр дэвшигчийн профайл болон ажлын тохирцыг шинжилж, МОНГОЛ ХЭЛЭЭР зөвлөгөө өг.

Нэр дэвшигч:
- Нэр: ${cv.name}
- Техник чадвар: ${(cv.technicalSkills || []).join(", ") || "байхгүй"}
- Хувийн чадвар: ${(cv.softSkills || []).slice(0, 5).join(", ") || "байхгүй"}
- Туршлага: ${cv.experienceYears} жил
- Боловсрол: ${(cv.education || []).join(", ") || "тодорхойгүй"}

Хамгийн тохирсон ажил: ${best?.title} @ ${best?.company} (${best?.score}% тохирц)
Дутуу техник чадварууд: ${allMissingTech.slice(0, 6).join(", ")}

Топ ${topMatches.length} ажлын байр:
${topMatches.map((j, i) => `${i + 1}. ${j.title} @ ${j.company} — ${j.score}% (техник:${j.breakdown.technicalScore}%, хувийн:${j.breakdown.softScore}%)`).join("\n")}

Дараах JSON бүтцээр МОНГОЛ ХЭЛЭЭР хариул:
{
  "overallAssessment": "2-3 өгүүлбэр: нэр дэвшигчийн ерөнхий үнэлгээ, давуу болон сул талууд — МОНГОЛООР",
  "strongestMatch": "хамгийн тохирсон ажлын гарчиг болон компани",
  "topSkillsToLearn": ["сурах ёстой 3 чухал техник чадвар"],
  "careerAdvice": "3-4 өгүүлбэр практик зөвлөгөө — яг юу хийх, хэрхэн бэлдэх — МОНГОЛООР",
  "jobRecommendations": [
    {
      "rank": 1,
      "title": "",
      "company": "",
      "score": 0,
      "whyGoodFit": "яагаад тохирч байгааг нэг өгүүлбэрээр — МОНГОЛООР",
      "actionToImprove": "оноо нэмэхийн тулд яг юу хийх — МОНГОЛООР"
    }
  ]
}`;

  const raw = await callOllama(prompt, systemPrompt, "json");

  try {
    return parseJSONFromLLM(raw);
  } catch {
    return buildFallbackRecommendation(cv, topMatches);
  }
}

function buildFallbackRecommendation(cv, topMatches) {
  const best = topMatches[0];
  const allMissing = [
    ...new Set(topMatches.flatMap((j) => j.missingTechnical || [])),
  ];

  return {
    overallAssessment: `${cv.name || "Та"} ${cv.experienceYears > 0 ? `${cv.experienceYears} жилийн туршлагатай` : "шинэ мэргэжилтэн"} бөгөөд ${(cv.technicalSkills || []).length} техник чадвартай.`,
    strongestMatch: best ? `${best.title} @ ${best.company}` : "Тодорхойгүй",
    topSkillsToLearn: allMissing.slice(0, 3),
    careerAdvice:
      "Дутуу техник ур чадваруудаа эзэмшиж, практик төслүүд хийж туршлагаа нэмэгдүүлээрэй.",
    jobRecommendations: topMatches.slice(0, 3).map((job, i) => ({
      rank: i + 1,
      title: job.title,
      company: job.company,
      score: job.score,
      whyGoodFit: `${(job.matchedSkills || []).length} ур чадвар тохирч байна.`,
      actionToImprove:
        (job.missingTechnical || []).length > 0
          ? `${job.missingTechnical.slice(0, 2).join(", ")} сурах хэрэгтэй.`
          : "Туршлагаа нэмэгдүүлэх хэрэгтэй.",
    })),
  };
}

module.exports = { generateRecommendation };
