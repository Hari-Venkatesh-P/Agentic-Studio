/* eslint-disable no-undef */
import dotenv from "dotenv";
import express from "express";
import cors from "cors";

dotenv.config();
import { uiRoutes } from "./backend/routes/ui.routes.js";
import { flightRoutes } from "./backend/routes/flight.routes.js";
import { openUiRoutes } from "./backend/routes/openui.routes.js";

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.use("/api", uiRoutes);
app.use("/api/agent/flights", flightRoutes);
app.use("/api/openui", openUiRoutes);

const port = Number(process.env.PORT || 3001);
app.listen(port, () => {
  console.log(`Agent backend running at http://localhost:${port}`);
});


