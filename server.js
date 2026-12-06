/* eslint-disable no-undef */
import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import { uiRoutes } from "./api/routes/form.routes.js";
import { flightRoutes } from "./api/routes/flight.routes.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.use("/api/form", uiRoutes);
app.use("/api/flights", flightRoutes);

const port = Number(process.env.PORT || 3001);
app.listen(port, () => {
  console.log(`Agent backend running at http://localhost:${port}`);
});


