const mongoose = require("mongoose");

const JobSchema = new mongoose.Schema(
  {
    url: String,
    title: String,
    company: String,
    salary: String,
    location: String,

    // Дэлгэрэнгүй мэдээлэл
    duties: String,
    requirements: String,
    additionalInfo: String,

    // Ollama-р боловсруулсан
    technicalSkills: [String],
    softSkills: [String],
    experienceYears: Number,
    level: String,
    education: String,

    postedDate: String,
  },
  { timestamps: true },
);

module.exports = mongoose.model("Job", JobSchema);
