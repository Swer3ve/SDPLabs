function errorHandler(err, req, res, next) {
  console.error("Алдаа:", err.message);

  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ error: "Файл 10MB-с хэтэрч байна" });
  }

  if (err.message?.includes("PDF")) {
    return res.status(400).json({ error: err.message });
  }

  if (err.message?.includes("GROQ_API_KEY")) {
    return res.status(503).json({
      error: "GROQ_API_KEY тохируулагдаагүй. SDPLabs/.env файлд key бичээд `docker compose up -d` дахин ажиллуулна уу.",
    });
  }

  if (err.message?.includes("Groq алдаа: 429")) {
    return res.status(429).json({
      error: "AI-ийн минутын хязгаар хэтэрлээ. 1 минут хүлээгээд дахин оролдоно уу.",
    });
  }

  if (err.message?.includes("Groq")) {
    return res.status(503).json({ error: "AI сервис түр ажиллахгүй байна" });
  }

  if (err.message?.includes("MongoDB") || err.name === "MongoError") {
    return res
      .status(503)
      .json({ error: "Мэдээллийн сан түр ажиллахгүй байна" });
  }

  res.status(500).json({
    error: "Серверийн алдаа",
    ...(process.env.NODE_ENV === "development" && { message: err.message }),
  });
}

module.exports = errorHandler;
