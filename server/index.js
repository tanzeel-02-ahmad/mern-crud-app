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
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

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
