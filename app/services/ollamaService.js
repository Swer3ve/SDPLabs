const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_MODEL = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

/**
 * Groq Chat Completions API дуудах
 * @param {string} prompt - User prompt
 * @param {string} systemPrompt - System prompt (optional)
 * @param {string} format - "json" бол JSON mode асаах
 */
async function callOllama(prompt, systemPrompt = null, format = null) {
  if (!GROQ_API_KEY) {
    throw new Error("GROQ_API_KEY тохируулагдаагүй байна (.env)");
  }

  const messages = [];
  if (systemPrompt) messages.push({ role: "system", content: systemPrompt });
  messages.push({ role: "user", content: prompt });

  const body = {
    model: GROQ_MODEL,
    messages,
    temperature: 0.2,
    top_p: 0.9,
  };

  // JSON mode — Groq нь OpenAI-тэй ижил response_format дэмждэг
  if (format === "json") {
    body.response_format = { type: "json_object" };
  }

  const response = await fetch(GROQ_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Groq алдаа: ${response.status} ${errText.slice(0, 200)}`);
  }

  const result = await response.json();
  const content = result.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error("Groq хариу хоосон байна");
  }

  return content;
}

function parseJSONFromLLM(raw) {
  const cleaned = raw
    .replace(/```(?:json)?\s*/gi, "")
    .replace(/```/g, "")
    .trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1)
    throw new Error("LLM хариунаас JSON олдсонгүй");
  return JSON.parse(cleaned.substring(start, end + 1));
}

function normalizeSkills(skills = []) {
  if (!Array.isArray(skills)) return [];
  return skills
    .map((s) => {
      const trimmed = s.trim();
      if (/^[A-Za-z0-9\s.\-/#+]+$/.test(trimmed)) return trimmed.toLowerCase();
      return trimmed;
    })
    .filter(Boolean)
    .filter((v, i, self) => self.indexOf(v) === i);
}

function removeLevelText(value = "") {
  return String(value)
    .replace(/\([^)]*\)/g, "") // (90%), (Анхлан суралцагч) бүгдийг авна
    .replace(/\s+/g, " ")
    .trim();
}

function cleanArrayLevels(arr = []) {
  if (!Array.isArray(arr)) return [];
  return arr.map(removeLevelText).filter(Boolean);
}

function cleanText(s = "") {
  return String(s).replace(/\s+/g, " ").trim();
}

function cleanExperienceAbout(value = "") {
  return String(value)
    .replace(/Баг удирдаж байсан туршлага.*$/i, "")
    .replace(/Цалингийн хүлээлт.*$/i, "")
    .replace(/\s+/g, " ")
    .trim();
}

function uniq(arr = []) {
  const seen = new Set();
  return arr
    .map((v) => cleanText(v))
    .filter(Boolean)
    .filter((v) => {
      const key = v.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

function sectionBetween(text, start, end) {
  const s = text.indexOf(start);
  if (s === -1) return "";
  const from = s + start.length;
  const e = end ? text.indexOf(end, from) : -1;
  return text.slice(from, e === -1 ? text.length : e).trim();
}

function extractBulletLines(section = "") {
  return section
    .split("\n")
    .map((l) => l.replace(/^•\s*/, "").trim())
    .filter(Boolean);
}

function yearFromDate(value = "") {
  const m = String(value).match(/\d{4}/);
  return m ? m[0] : "";
}

function calcYearsFromDates(start, end, currently) {
  const startYear = Number(yearFromDate(start));
  const endYear = currently
    ? new Date().getFullYear()
    : Number(yearFromDate(end));

  if (!startYear || !endYear || endYear < startYear) return 0;
  return endYear - startYear;
}

function normalizeGender(value = "") {
  const v = value.toLowerCase();
  if (v.includes("эрэгтэй") || v === "male") return "male";
  if (v.includes("эмэгтэй") || v === "female") return "female";
  return "";
}

function normalizeMarital(value = "") {
  const v = value.toLowerCase();
  if (v.includes("гэрлээгүй") || v.includes("single")) return "Гэрлээгүй";
  if (v.includes("гэрлэсэн") || v.includes("married")) return "Гэрлэсэн";
  return value || "";
}

function extractAboutFromResume(text = "") {
  const lines = text
    .split(/\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const sectionIndex = lines.findIndex((l) => l.includes("Ерөнхий мэдээлэл"));
  if (sectionIndex <= 0) return "";

  const beforeSections = lines.slice(0, sectionIndex);

  const aboutLine = beforeSections.find((line, index) => {
    const lower = line.toLowerCase();

    // 1-р мөр ихэвчлэн нэр + утас байдаг тул алгасна
    if (index === 0) return false;

    // email / domain алгасна
    if (line.includes("@")) return false;
    if (lower.includes("gmail")) return false;
    if (lower.includes("yahoo")) return false;
    if (lower.includes("outlook")) return false;
    if (/^(com|mn|net|org)$/i.test(line)) return false;

    // утасны дугаар орсон мөр алгасна
    if (/\b\d{8}\b/.test(line)) return false;

    // зөвхөн латин нэр шиг мөр байвал алгасна
    if (/^[A-Za-z\s.]+$/.test(line)) return false;

    return true;
  });

  return aboutLine || "";
}

function extractCVFallback(resumeText) {
  const text = resumeText || "";
  const about = extractAboutFromResume(text);

  const birthDate = text.match(/Төрсөн огноо:\s*([0-9-]+)/)?.[1] || "";
  const genderRaw = text.match(/Хүйс:\s*([^\s]+)/)?.[1] || "";
  const maritalRaw =
    text.match(/Гэрлэлтийн байдал:\s*([^\n]+)/)?.[1]?.trim() || "";
  const register =
    text.match(/Регистрийн дугаар:\s*([А-ЯӨҮЁA-Z0-9]+)/i)?.[1] || "";

  const driverRaw =
    text.match(/Жолооны үнэмлэх:\s*([A-ZА-ЯӨҮЁ,\s]+)/)?.[1] || "";
  const driverLicense = driverRaw
    .split(/[,\s]+/)
    .map((x) => x.trim())
    .filter(Boolean);

  const expSection = sectionBetween(text, "Ажлын туршлага", "Боловсрол");
  const expLines = expSection
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const experienceCompany =
    expLines.find((l) => !l.startsWith("•") && !l.includes("Цалингийн")) || "";

  const jobLine = expLines.find((l) => l.startsWith("•")) || "";
  const jobMatch = jobLine.match(
    /•\s*(.+?)\s+(\d{4}(?:-\d{2}-\d{2})?)\s*-\s*(Ажиллаж байгаа|\d{4}(?:-\d{2}-\d{2})?)/,
  );

  const experienceAbout = expLines
    .filter(
      (l) =>
        l !== experienceCompany &&
        l !== jobLine &&
        !l.includes("Цалингийн") &&
        !l.includes("Баг удирдаж байсан"),
    )
    .join(" ")
    .trim();

  const experienceJobTitle = jobMatch?.[1]?.trim() || "";
  const employmentStartDate = yearFromDate(jobMatch?.[2] || "");
  const currentlyWorking = (jobMatch?.[3] || "").includes("Ажиллаж байгаа");
  const employmentEndDate = currentlyWorking
    ? ""
    : yearFromDate(jobMatch?.[3] || "");

  const experienceYears = calcYearsFromDates(
    employmentStartDate,
    employmentEndDate,
    currentlyWorking,
  );

  const educationSection = sectionBetween(text, "Боловсрол", "Ур чадвар");
  const eduLines = educationSection
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const eduMain = eduLines.find((l) => /\d{4}/.test(l)) || "";
  const eduMainMatch = eduMain.match(
    /^(.+?)\s+(\d{4})\s*-\s*(Суралцаж байгаа|\d{4})/,
  );

  const educationInstitution = eduMainMatch?.[1]?.trim() || "";
  const educationStartDate = eduMainMatch?.[2] || "";
  const currentlyStudying = (eduMainMatch?.[3] || "").includes(
    "Суралцаж байгаа",
  );
  const educationEndDate = currentlyStudying ? "" : eduMainMatch?.[3] || "";

  const eduDetail =
    eduLines.find((l) => l.includes("|") && l.toLowerCase().includes("голч")) ||
    "";

  const eduParts = eduDetail.split("|").map((x) => x.trim());
  const educationLevel = eduParts[0] || "";
  const educationOccupation = eduParts[1] || "";
  const educationGpa = eduDetail.match(/([0-9.]+)\s*голч/i)?.[1] || "";
  const educationCountry = eduParts[3] || "";

  const softSection = sectionBetween(
    text,
    "Хувийн ур чадвар:",
    "Гадаад хэлний мэдлэг:",
  );
  const softSkills = extractBulletLines(softSection);

  const langSection = sectionBetween(
    text,
    "Гадаад хэлний мэдлэг:",
    "Компьютерын программын мэдлэг:",
  );
  const languages = uniq(
    langSection.match(/[А-ЯӨҮЁA-Za-z\s]+хэл\s*\([^)]*\)/g) || [],
  );

  const computerSection = sectionBetween(
    text,
    "Компьютерын программын мэдлэг:",
    "Урлагийн ур чадвар:",
  );
  const ComputerKnowledge = extractBulletLines(computerSection).map((s) =>
    s.replace(/\([^)]*\)/g, "").trim(),
  );

  const talentSection = sectionBetween(
    text,
    "Урлагийн ур чадвар:",
    "Спортын ур чадвар:",
  );
  const talents = uniq(talentSection.match(/[^()\n]+?\([^)]*\)/g) || []);

  const sportSection = sectionBetween(
    text,
    "Спортын ур чадвар:",
    "Мэргэжлийн ур чадвар:",
  );
  const sports = uniq(sportSection.match(/[^()\n]+?\([^)]*\)/g) || []);

  const techSection = sectionBetween(text, "Мэргэжлийн ур чадвар:", "");
  const technicalSkills = extractBulletLines(techSection);

  return {
    birthDate,
    about,
    gender: normalizeGender(genderRaw),
    register,
    driverLicense,
    maritalStatus: normalizeMarital(maritalRaw),

    experienceCompany,
    experienceJobTitle,
    employmentStartDate,
    employmentEndDate,
    currentlyWorking,
    experienceYears,
    experienceAbout,

    educationLevel,
    educationCountry,
    educationOccupation,
    educationInstitution,
    educationGpa,
    educationStartDate,
    educationEndDate,
    currentlyStudying,

    technicalSkills,
    softSkills,
    languages,
    ComputerKnowledge,
    talents,
    sports,
  };
}

async function extractCVData(resumeText) {
  const systemPrompt = `You are a precise resume parser. Extract ONLY information explicitly written in the resume. 
Never infer, hallucinate, or add anything not directly stated.
Return ONLY raw JSON. No markdown, no explanation.`;

  const prompt = `Parse this resume and extract structured data. Extract ALL skills without any limit.

Output JSON schema:
{
  "name": "full name as written",
  "firstName": "",
  "lastName": "",

  "birthDate": "",
  "gender": "",
  "register": "",
  "driverLicense": [],
  "maritalStatus": "",

  "about": "",

  "experienceJobTitle": "",
  "experienceCompany": "",
  "employmentStartDate": "",
  "employmentEndDate": "",
  "currentlyWorking": false,
  "experienceAbout": "",
  "experienceYears": 0,

  "educationLevel": "",
  "educationCountry": "",
  "educationBranch": "",
  "educationOccupation": "",
  "educationInstitution": "",
  "educationGpa": "",
  "educationStartDate": "",
  "educationEndDate": "",
  "currentlyStudying": false,
  "education": [],

  "technicalSkills": [],
  "softSkills": [],
  "languages": [],
  "ComputerKnowledge": [],
  "talents": [],
  "sports": []
}

Critical rules:
- Extract ONLY information explicitly written in the resume.
- Do NOT infer or hallucinate.
- Keep Mongolian text in Mongolian.
- Extract ALL listed skills without limit.
- technicalSkills: extract skills from "Мэргэжлийн ур чадвар" section.
- ComputerKnowledge: extract all tools/programming/software items from "Компьютерын программын мэдлэг".
- softSkills: extract every item from "Хувийн ур чадвар".
- languages: extract every language.
- talents: extract every item from "Урлагийн ур чадвар".
- sports: extract every item from "Спортын ур чадвар".
- driverLicense must be array, for example ["B"].
- currentlyWorking true if text contains "Ажиллаж байгаа".
- currentlyStudying true if text contains "Суралцаж байгаа".
- employmentStartDate and employmentEndDate should be year only if possible.
- educationStartDate and educationEndDate should be year only if possible.
- experienceYears should be calculated from employmentStartDate to employmentEndDate/current year.

Resume text:
${resumeText}`;

  const raw = await callOllama(prompt, systemPrompt, "json");
  const parsed = parseJSONFromLLM(raw);
  const fallback = extractCVFallback(resumeText);

  const fullName = cleanText(parsed.name || "").trim();
  const nameParts = fullName.split(/\s+/).filter(Boolean);

  // PDF дээр "Ganbaatar Erkhembayar" гэж байгаа тул:
  // Ganbaatar = овог, Erkhembayar = нэр
  const parsedLastName = nameParts[0] || "";
  const parsedFirstName = nameParts.slice(1).join(" ") || "";

  return {
    name: fullName,
    firstName: parsedFirstName,
    lastName: parsedLastName,

    birthDate: parsed.birthDate || fallback.birthDate || "",
    gender: normalizeGender(parsed.gender || fallback.gender || ""),
    register: parsed.register || fallback.register || "",
    driverLicense:
      Array.isArray(parsed.driverLicense) && parsed.driverLicense.length
        ? parsed.driverLicense
        : fallback.driverLicense || [],

    maritalStatus: parsed.maritalStatus || fallback.maritalStatus || "",

    experienceJobTitle:
      parsed.experienceJobTitle || fallback.experienceJobTitle || "",
    experienceCompany:
      parsed.experienceCompany || fallback.experienceCompany || "",
    employmentStartDate:
      parsed.employmentStartDate || fallback.employmentStartDate || "",
    employmentEndDate:
      parsed.employmentEndDate || fallback.employmentEndDate || "",
    currentlyWorking: Boolean(
      parsed.currentlyWorking || fallback.currentlyWorking,
    ),
    experienceAbout: cleanExperienceAbout(
      parsed.experienceAbout || fallback.experienceAbout || "",
    ),

    educationLevel: parsed.educationLevel || fallback.educationLevel || "",
    educationCountry:
      parsed.educationCountry || fallback.educationCountry || "",
    educationBranch: parsed.educationBranch || "",
    educationOccupation:
      parsed.educationOccupation || fallback.educationOccupation || "",
    educationInstitution:
      parsed.educationInstitution || fallback.educationInstitution || "",
    educationGpa: parsed.educationGpa || fallback.educationGpa || "",
    educationStartDate:
      parsed.educationStartDate || fallback.educationStartDate || "",
    educationEndDate:
      parsed.educationEndDate || fallback.educationEndDate || "",
    currentlyStudying: Boolean(
      parsed.currentlyStudying || fallback.currentlyStudying,
    ),

    education: Array.isArray(parsed.education) ? parsed.education : [],

    about: parsed.about || fallback.about || "",

    technicalSkills: normalizeSkills(
      parsed.technicalSkills?.length
        ? parsed.technicalSkills
        : fallback.technicalSkills,
    ),

    softSkills: normalizeSkills(
      parsed.softSkills?.length ? parsed.softSkills : fallback.softSkills,
    ),

    languages: cleanArrayLevels(
      Array.isArray(parsed.languages) && parsed.languages.length
        ? parsed.languages
        : fallback.languages || [],
    ),

    ComputerKnowledge: normalizeSkills(
      cleanArrayLevels(
        parsed.ComputerKnowledge?.length
          ? parsed.ComputerKnowledge
          : fallback.ComputerKnowledge,
      ),
    ),

    talents: cleanArrayLevels(
      Array.isArray(parsed.talents) && parsed.talents.length
        ? parsed.talents
        : fallback.talents || [],
    ),

    sports: cleanArrayLevels(
      Array.isArray(parsed.sports) && parsed.sports.length
        ? parsed.sports
        : fallback.sports || [],
    ),

    experienceYears: Math.max(
      0,
      Math.round(
        Number(parsed.experienceYears) || Number(fallback.experienceYears) || 0,
      ),
    ),
  };
}

module.exports = { callOllama, parseJSONFromLLM, extractCVData };
