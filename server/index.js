import dotenv from "dotenv";
dotenv.config();

import dns from "dns";
dns.setServers(["8.8.8.8", "8.8.4.4"]);

import express from "express";
import connection from "./database/db.js";
import router from "./routes/route.js";
import cors from "cors";
import bodyParser from "body-parser";

const app = express();

app.use(cors());
app.use(bodyParser.json({ extended: true }));
app.use(bodyParser.urlencoded({ extended: true }));

app.get("/", (req, res) => {
  res.send("MERN CRUD Backend is running!");
});

app.use("/", router);

const username = process.env.DB_USERNAME;
const password = process.env.DB_PASSWORD;

// Start connection immediately so warm instances reuse it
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
