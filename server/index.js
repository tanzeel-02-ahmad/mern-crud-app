import dotenv from "dotenv";
dotenv.config();

import dns from "dns";
if (process.env.USE_CUSTOM_DNS === "true") {
  try {
    dns.setServers(["8.8.8.8", "8.8.4.4"]);
  } catch (err) {
    console.warn("Could not override DNS servers:", err.message);
  }
}

import express from "express";
import cors from "cors";
import connection from "./database/db.js";
import router from "./routes/route.js";

const app = express();

const allowedOrigins = (process.env.CLIENT_URL || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.length === 0) {
        return callback(null, true);
      }
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "x-confirm-delete-all"],
  }),
);

// Rate limiter for mutating requests (POST, PUT, PATCH, DELETE)
const RATE_WINDOW_MS = 60 * 1000;
const MAX_MUTATIONS_PER_WINDOW = 30;
const MAX_TRACKED_KEYS = 5000;
const mutationHits = new Map();

const pruneExpiredRateEntries = (now = Date.now()) => {
  for (const [key, entry] of mutationHits.entries()) {
    if (now - entry.windowStart >= RATE_WINDOW_MS) {
      mutationHits.delete(key);
    }
  }
};

const cleanupTimer = setInterval(() => {
  pruneExpiredRateEntries();
}, RATE_WINDOW_MS);
cleanupTimer.unref();

const getClientKey = (req) => {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    return forwarded.split(",")[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || "unknown";
};

const mutationRateLimiter = (req, res, next) => {
  if (!["POST", "PUT", "PATCH", "DELETE"].includes(req.method)) {
    return next();
  }

  const now = Date.now();
  if (mutationHits.size >= MAX_TRACKED_KEYS) {
    pruneExpiredRateEntries(now);
    if (mutationHits.size >= MAX_TRACKED_KEYS) {
      const oldestKey = mutationHits.keys().next().value;
      if (oldestKey) mutationHits.delete(oldestKey);
    }
  }

  const key = `${getClientKey(req)}:${req.method}`;
  const current = mutationHits.get(key);

  if (!current || now - current.windowStart >= RATE_WINDOW_MS) {
    mutationHits.set(key, { windowStart: now, count: 1 });
    return next();
  }

  current.count += 1;
  if (current.count > MAX_MUTATIONS_PER_WINDOW) {
    const retryAfterSec = Math.max(
      1,
      Math.ceil((RATE_WINDOW_MS - (now - current.windowStart)) / 1000),
    );
    res.set("Retry-After", String(retryAfterSec));
    return res
      .status(429)
      .json({ message: "Too many requests. Please try again shortly." });
  }

  return next();
};

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(mutationRateLimiter);

app.get("/", (req, res) => {
  res.send("MERN CRUD Backend is running!");
});

app.use("/", router);

// JSON 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Global Express error handler
app.use((err, req, res, next) => {
  console.error("Unhandled Express error:", err);
  if (err?.message === "Not allowed by CORS") {
    return res.status(403).json({ message: "CORS policy blocked this origin" });
  }
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Invalid JSON payload" });
  }
  return res.status(500).json({ message: "Internal server error." });
});

const username = process.env.DB_USERNAME;
const password = process.env.DB_PASSWORD;

// Warm up cached DB connection when a serverless/long-lived instance boots
connection(username, password).catch((err) => {
  console.error("Initial DB connection error:", err.message);
});

const PORT = process.env.PORT || 8000;
if (!process.env.VERCEL) {
  app.listen(PORT, () =>
    console.log(`Server is running successfully on PORT ${PORT}`),
  );
}

export default app;
