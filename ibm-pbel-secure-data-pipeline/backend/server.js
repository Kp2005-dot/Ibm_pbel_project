const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
const path = require("path");
const pipelineRoutes = require("./routes/pipeline");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({
  origin: process.env.ALLOWED_ORIGIN || `http://localhost:${PORT}`
}));
app.use(express.json({ limit: "100kb" }));
app.use("/api", rateLimit({
  windowMs: 60 * 1000,
  limit: 60,
  standardHeaders: "draft-7",
  legacyHeaders: false
}));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "IBM PBEL Secure Data Pipeline Demo" });
});

app.use("/api", pipelineRoutes);
app.use(express.static(path.join(__dirname, "../frontend")));

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

app.use((err, _req, res, _next) => {
  console.error("Server error:", err.message);
  res.status(500).json({ error: "An unexpected server error occurred." });
});

app.listen(PORT, () => {
  console.log(`PBEL workstation running at http://localhost:${PORT}`);
});
