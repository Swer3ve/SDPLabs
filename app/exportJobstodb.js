const mongoose = require("mongoose");
const Job = require("./models/Job");
const jobs = require("./structured_jobs.json");

async function main() {
  await mongoose.connect(process.env.MONGO_URI || "mongodb://localhost:27017/cv_ai");

  await Job.deleteMany({});

  await Job.insertMany(jobs);

  console.log("Imported", jobs.length, "jobs");

  process.exit();
}

main();
