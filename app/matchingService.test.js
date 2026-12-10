const express = require("express");
const { matchCVToAllJobs } = require("./services/matchingService");

// Mock DB and Groq so the route test needs neither MongoDB nor an API key.
jest.mock("./models/Job", () => ({ find: jest.fn() }));
jest.mock("./services/recommendationService", () => ({
  generateRecommendation: jest.fn(),
}));
const Job = require("./models/Job");
const { generateRecommendation } = require("./services/recommendationService");
const matchRoutes = require("./routes/matchRoutes");

const job = (id, title, technicalSkills) => ({ _id: id, title, technicalSkills, softSkills: [] });

// 1. Normal
test("ranks the best match first and excludes jobs with no technical match", () => {
  // Arrange
  const cv = {
    technicalSkills: ["react", "node.js"],
    softSkills: [],
    experienceYears: 2,
  };
  const jobs = [
    job("1", "Accountant", ["excel", "1c"]),
    job("2", "Frontend Dev", ["react", "typescript"]),
    job("3", "Web Dev", ["reactjs", "node.js"]),
  ];

  // Act
  const result = matchCVToAllJobs(cv, jobs, 5);

  // Assert
  expect(result.map((job) => job.title)).toEqual(["Web Dev", "Frontend Dev"]);
});

// 2. Normal
test("lists the job skills the CV is missing", () => {
  const cv = { technicalSkills: ["react"] };
  const [top] = matchCVToAllJobs(cv, [job("1", "Frontend", ["react", "typescript"])], 5);
  expect(top.missingTechnical).toEqual(["typescript"]);
});

// 3. Edge
test("returns no more than topN results", () => {
  const jobs = Array.from({ length: 5 }, (_, i) => job(String(i), `J${i}`, ["sql"]));
  expect(matchCVToAllJobs({ technicalSkills: ["sql"] }, jobs, 3)).toHaveLength(3);
});

// 4. Edge
test("CV with no skills matches nothing", () => {
  expect(matchCVToAllJobs({ technicalSkills: [] }, [job("1", "Dev", ["sql"])], 5)).toEqual([]);
});

// 5. Mock
test("POST /api/match/json reads jobs from DB and passes top matches to the AI step", async () => {
  // Arrange
  Job.find.mockReturnValue({ lean: () => Promise.resolve([job("1", "Web Dev", ["react"])]) });
  generateRecommendation.mockResolvedValue({ overallAssessment: "ok" });
  const app = express().use(express.json()).use("/api/match", matchRoutes);
  const server = app.listen(0);
  try {
    // Act
    const res = await fetch(`http://localhost:${server.address().port}/api/match/json`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ technicalSkills: ["react"] }),
    });
    // Assert
    expect(res.status).toBe(200);
    const [cvArg, matchesArg] = generateRecommendation.mock.calls[0];
    expect(cvArg.technicalSkills).toEqual(["react"]);
    expect(matchesArg[0].title).toBe("Web Dev");
  } finally {
    server.close();
  }
});
