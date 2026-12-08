require("dotenv").config();

const express = require("express");
const cors = require("cors");
const client = require("prom-client");
const fs = require("fs");
const connectDB = require("./config/database");
const matchRoutes = require("./routes/matchRoutes");
const errorHandler = require("./middleware/errorHandler");
const { callOllama } = require("./services/ollamaService");

const app = express();
const PORT = process.env.PORT || 3000;

if (!fs.existsSync("uploads")) fs.mkdirSync("uploads");

app.use(
  cors({
    origin: ["http://localhost:3001", "http://localhost:3000"],
    methods: ["GET", "POST"],
  }),
);

// Same metric names as the old Flask app, so Grafana dashboard and alert rules keep working.
const REQUESTS = new client.Counter({
  name: "app_requests_total",
  help: "HTTP requests",
  labelNames: ["method", "endpoint", "status"],
});
const LATENCY = new client.Histogram({
  name: "app_request_duration_seconds",
  help: "HTTP request latency",
  labelNames: ["endpoint"],
});

app.use((req, res, next) => {
  if (req.path === "/metrics") return next();
  const end = LATENCY.startTimer();
  res.on("finish", () => {
    // Route pattern, not raw path, so 404 scans cannot blow up label cardinality.
    // shortcut: matched path used as label (baseUrl is reset by now); fine while no route has :params, switch to req.route.path then.
    const endpoint = req.route ? req.originalUrl.split("?")[0] : "unmatched";
    end({ endpoint });
    REQUESTS.inc({ method: req.method, endpoint, status: res.statusCode });
  });
  next();
});

app.get("/metrics", async (req, res) => {
  res.set("Content-Type", client.register.contentType);
  res.end(await client.register.metrics());
});

app.use(express.json({ limit: "5mb" }));
app.use("/api/match", matchRoutes);

// ── Chat endpoint ──────────────────────────────
app.post("/api/chat", async (req, res, next) => {
  try {
    const { question, context } = req.body;
    if (!question)
      return res.status(400).json({ error: "Асуулт хоосон байна" });

    const systemPrompt = `Чи Монголын ажил хайгчдад зориулсан мэргэжлийн карьерын зөвлөх AI юм.
Монгол хэлээр хариулна. Тодорхой, практик, урам өгсөн хариулт өг.
Хэрэв CV болон ажлын мэдээлэл байвал тэр контекстэд үндэслэн хариулна.
Хэрэв контекст байхгүй бол ерөнхий зөвлөгөө өг.`;

    const prompt = context
      ? `Энэ хэрэглэгчийн мэдээлэл:\n${context}\n\nАсуулт: ${question}\n\nХариулт:`
      : `Асуулт: ${question}\n\nХариулт:`;

    const answer = await callOllama(prompt, systemPrompt);
    res.json({ answer: answer.trim() });
  } catch (err) {
    next(err);
  }
});

app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use((req, res) => res.status(404).json({ error: "Route олдсонгүй" }));
app.use(errorHandler);

connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`✓ Сервер ажиллаж байна: http://localhost:${PORT}`);
    console.log(`✓ Health check: http://localhost:${PORT}/health`);
  });
});
