/* eslint-disable no-undef */
import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

import { uiRoutes } from "./api/routes/form.routes.js";
import { flightRoutes } from "./api/routes/flight.routes.js";

dotenv.config();

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors());
app.use(express.json({ limit: "1mb" }));

// API routes
app.use("/api/form", uiRoutes);
app.use("/api/flights", flightRoutes);

// Serve React frontend
const distPath = path.join(__dirname, "dist");

app.use(express.static(distPath));

// React fallback
app.use((req, res, next) => {
  if (req.path.startsWith("/api/")) {
    return next();
  }

  res.sendFile(path.join(distPath, "index.html"));
});

// 404 for unknown API endpoints
app.use((req, res) => {
  res.status(404).json({ message: "API endpoint not found" });
});

const port = Number(process.env.PORT || 3001);

app.listen(port, () => {
  console.log(`Agent backend running on port ${port}`);
});
