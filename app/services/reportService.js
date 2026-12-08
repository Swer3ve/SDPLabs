function getScoreLabel(score) {
  if (score >= 80) return "Маш сайн тохирч байна";
  if (score >= 60) return "Сайн тохирч байна";
  if (score >= 40) return "Дунд зэрэг тохирч байна";
  return "Бага тохирч байна";
}

function buildFinalReport(cv, topMatches, recommendation) {
  const avgScore = topMatches.length
    ? Math.round(
        topMatches.reduce((s, j) => s + j.score, 0) / topMatches.length,
      )
    : 0;

  // Бүх ажлуудаас хамгийн их дутагдаж байгаа skills давтамж тоолох
  const missingFrequency = {};
  for (const job of topMatches) {
    for (const skill of job.missingTechnical || []) {
      missingFrequency[skill] = (missingFrequency[skill] || 0) + 1;
    }
  }

  const prioritySkills = Object.entries(missingFrequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([skill, count]) => ({ skill, neededInJobs: count }));

  return {
    generatedAt: new Date().toISOString(),

    candidate: {
      ...cv,

      name: cv.name || "Тодорхойгүй",
      firstName: cv.firstName || "",
      lastName: cv.lastName || "",

      birthDate: cv.birthDate || "",
      gender: cv.gender || "",
      register: cv.register || "",
      driverLicense: cv.driverLicense || [],
      maritalStatus: cv.maritalStatus || "",

      about: cv.about || "",

      experienceJobTitle: cv.experienceJobTitle || "",
      experienceCompany: cv.experienceCompany || "",
      employmentStartDate: cv.employmentStartDate || "",
      employmentEndDate: cv.employmentEndDate || "",
      currentlyWorking: cv.currentlyWorking || false,
      experienceAbout: cv.experienceAbout || "",
      experienceYears: cv.experienceYears || 0,

      educationLevel: cv.educationLevel || "",
      educationCountry: cv.educationCountry || "",
      educationBranch: cv.educationBranch || "",
      educationOccupation: cv.educationOccupation || "",
      educationInstitution: cv.educationInstitution || "",
      educationGpa: cv.educationGpa || "",
      educationStartDate: cv.educationStartDate || "",
      educationEndDate: cv.educationEndDate || "",
      currentlyStudying: cv.currentlyStudying || false,
      education: cv.education || [],

      technicalSkills: cv.technicalSkills || [],
      softSkills: cv.softSkills || [],
      languages: cv.languages || [],
      ComputerKnowledge: cv.ComputerKnowledge || [],
      talents: cv.talents || [],
      sports: cv.sports || [],

      totalSkills:
        (cv.technicalSkills || []).length +
        (cv.softSkills || []).length +
        (cv.ComputerKnowledge || []).length +
        (cv.languages || []).length +
        (cv.talents || []).length +
        (cv.sports || []).length,
    },

    summary: {
      totalJobsMatched: topMatches.length,
      averageMatchScore: avgScore,
      bestScore: topMatches[0]?.score || 0,
      bestMatch: topMatches[0]
        ? `${topMatches[0].title} @ ${topMatches[0].company}`
        : "Байхгүй",
    },

    topMatches: topMatches.map((job, i) => ({
      rank: i + 1,
      title: job.title,
      company: job.company,
      salary: job.salary,
      location: job.location || "",
      url: job.url || "",
      duties: job.duties || "",
      requirements: job.requirements || "",
      additionalInfo: job.additionalInfo || "",
      requiredTechnical: job.requiredTechnical || [],
      requiredSoft: job.requiredSoft || [],
      score: job.score,
      scoreLabel: getScoreLabel(job.score),
      matchedSkills: job.matchedSkills || [],
      missingTechnical: job.missingTechnical || [],
      missingSoft: job.missingSoft || [],
      experienceGap: job.experienceGap || 0,
      breakdown: job.breakdown,
    })),

    skillAnalysis: {
      prioritySkillsToLearn: prioritySkills,
      topSkillsToLearn: recommendation.topSkillsToLearn || [],
    },

    aiRecommendation: {
      overallAssessment: recommendation.overallAssessment || "",
      strongestMatch: recommendation.strongestMatch || "",
      careerAdvice: recommendation.careerAdvice || "",
      jobRecommendations: recommendation.jobRecommendations || [],
    },
  };
}

module.exports = { buildFinalReport };
