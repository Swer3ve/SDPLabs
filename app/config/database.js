const mongoose = require("mongoose");

async function connectDB() {
  try {
    await mongoose.connect(
      process.env.MONGO_URI || "mongodb://localhost:27017/cv_ai",
    );
    console.log("MongoDB холбогдлоо");
  } catch (err) {
    console.error("MongoDB алдаа:", err.message);
    process.exit(1);
  }
}

module.exports = connectDB;
