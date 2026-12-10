/**
 * SCORE ТООЦООЛЛЫН ТАЙЛБАР:
 *
 * Нийт оноо = техник(50%) + soft(15%) + туршлага(20%) + боловсрол(15%)
 *
 * Техник skills (50%):
 *   - Exact match: бүрэн тохирвол +1
 *   - Partial match: хэсэгчлэн тохирвол +0.6
 *   - Ажлын байр skills хоосон бол → 0
 *
 * Soft skills (15%):
 *   - Тохирсон / Нийт × 100
 *
 * Туршлага (20%):
 *   - CV жил >= Шаардлага → 100
 *   - CV жил < Шаардлага → (CV / Шаардлага) × 100
 *   - Хэт их туршлага (2x) → 85 (overqualified penalty)
 *
 * Боловсрол (15%):
 *   - Шаардлага хангасан → 100
 *   - Шаардлага байхгүй → 100
 *   - Дутуу → 50
 */

const WEIGHTS = {
  technical: 0.5,
  soft: 0.15,
  experience: 0.2,
  education: 0.15,
};

const EDU_LEVELS = {
  бакалавр: 1,
  bachelor: 1,
  магистр: 2,
  master: 2,
  доктор: 3,
  phd: 3,
  шаардлагагүй: 0,
  none: 0,
  "": 0,
};

function getEduLevel(edu) {
  if (!edu) return 0;
  const normalized = (Array.isArray(edu) ? edu.join(" ") : edu).toLowerCase();
  for (const [key, val] of Object.entries(EDU_LEVELS)) {
    if (normalized.includes(key)) return val;
  }
  return 0;
}

function skillsMatch(cvSkill, jobSkill) {
  const a = cvSkill.trim().toLowerCase();
  const b = jobSkill.trim().toLowerCase();
  if (a === b) return 1.0;
  if (a.includes(b) || b.includes(a)) return 0.6;
  // Alias match: js == javascript, ts == typescript
  const aliases = {
    js: "javascript",
    ts: "typescript",
    react: "reactjs",
    node: "node.js",
    postgres: "postgresql",
    mongo: "mongodb",
  };
  const aAlias = aliases[a] || a;
  const bAlias = aliases[b] || b;
  if (aAlias === bAlias) return 1.0;
  return 0;
}

function mergeSkills(...lists) {
  const seen = new Set();

  return lists
    .flatMap((list) => (Array.isArray(list) ? list : []))
    .filter(Boolean)
    .map((s) => String(s).trim())
    .filter(Boolean)
    .filter((skill) => {
      const key = skill.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

function compareSkills(cvSkills = [], jobSkills = []) {
  if (!jobSkills || jobSkills.length === 0) {
    return { matched: [], missing: [], score: 0 };
  }

  const matched = [];
  const missing = [];
  let totalScore = 0;

  for (const jobSkill of jobSkills) {
    let bestMatch = 0;
    let matchedWith = null;

    for (const cvSkill of cvSkills) {
      const m = skillsMatch(cvSkill, jobSkill);
      if (m > bestMatch) {
        bestMatch = m;
        matchedWith = cvSkill;
      }
    }

    if (bestMatch > 0) {
      matched.push(jobSkill);
      totalScore += bestMatch;
    } else {
      missing.push(jobSkill);
    }
  }

  const score = Math.round((totalScore / jobSkills.length) * 100);
  return { matched, missing, score };
}

function calcExperienceScore(cvYears = 0, jobYears = 0) {
  if (!jobYears || jobYears === 0) return 100;
  if (cvYears === 0 && jobYears === 0) return 100;
  // Overqualified penalty: 2x туршлагаас дээш бол 85
  if (cvYears >= jobYears * 2 && jobYears > 0) return 85;
  if (cvYears >= jobYears) return 100;
  return Math.round((cvYears / jobYears) * 100);
}

function calcEducationScore(cvEducation = [], jobEducation = "") {
  if (!jobEducation || jobEducation === "Шаардлагагүй") return 100;
  const required = getEduLevel(jobEducation);
  if (required === 0) return 100;
  const cvLevel = getEduLevel(cvEducation.join(" "));
  if (cvLevel >= required) return 100;
  return 50;
}

function matchCVToJob(cv, job) {
  const cvTechnicalSkills = mergeSkills(
    cv.technicalSkills,
    cv.ComputerKnowledge,
    cv.computerKnowledge,
  );

  const techResult = compareSkills(cvTechnicalSkills, job.technicalSkills);

  const softResult = compareSkills(cv.softSkills, job.softSkills);
  const expScore = calcExperienceScore(cv.experienceYears, job.experienceYears);
  const eduScore = calcEducationScore(cv.education, job.education);
  const expGap = Math.max(
    0,
    (job.experienceYears || 0) - (cv.experienceYears || 0),
  );

  const totalScore = Math.round(
    techResult.score * WEIGHTS.technical +
      softResult.score * WEIGHTS.soft +
      expScore * WEIGHTS.experience +
      eduScore * WEIGHTS.education,
  );

  return {
    jobId: job._id,
    title: job.title,
    company: job.company,
    salary: job.salary,
    location: job.location || "",
    url: job.url || "",
    duties: job.duties || "",
    requirements: job.requirements || "",
    additionalInfo: job.additionalInfo || "",
    requiredTechnical: job.technicalSkills || [],
    requiredSoft: job.softSkills || [],
    score: totalScore,
    requiredTechnical: job.technicalSkills || [],
    requiredSoft: job.softSkills || [],
    matchedSkills: [...techResult.matched, ...softResult.matched],
    missingTechnical: techResult.missing,
    missingSoft: softResult.missing,
    experienceGap: expGap,
    breakdown: {
      technicalScore: techResult.score,
      softScore: softResult.score,
      experienceScore: expScore,
      educationScore: eduScore,
    },
  };
}

function matchCVToAllJobs(cv, jobs, topN = 5) {
  return jobs
    .map((job) => matchCVToJob(cv, job))
    .filter((r) => r.score > 0 && r.breakdown.technicalScore > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, topN);
}

module.exports = { matchCVToAllJobs, matchCVToJob };
