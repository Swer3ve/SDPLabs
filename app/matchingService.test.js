const { matchCVToAllJobs } = require("./services/matchingService");

test("ranks the job with matching skills first", () => {
  // Arrange
  const cv = { technicalSkills: ["react", "node.js"], softSkills: [], experienceYears: 2 };
  const jobs = [
    { _id: "1", title: "Accountant", technicalSkills: ["excel", "1c"], softSkills: [] },
    { _id: "2", title: "Web Dev", technicalSkills: ["reactjs", "node.js"], softSkills: [] },
  ];
  // Act
  const result = matchCVToAllJobs(cv, jobs, 2);
  // Assert: jobs with zero technical match are dropped
  expect(result.map((j) => j.title)).toEqual(["Web Dev"]);
});

test("returns no more than topN results", () => {
  const jobs = Array.from({ length: 5 }, (_, i) => ({ _id: String(i), title: `J${i}`, technicalSkills: ["sql"] }));
  expect(matchCVToAllJobs({ technicalSkills: ["sql"] }, jobs, 3)).toHaveLength(3);
});
